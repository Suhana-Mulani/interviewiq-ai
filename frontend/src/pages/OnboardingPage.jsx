import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { FiArrowRight, FiFileText } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";
import api from "../services/api.js";
import { Button, Card, ErrorBanner, Field, FormError, Input, Page, PageHeader, Select, Subtitle, TextArea, Title } from "../components/ui.jsx";

const Intro = styled.div`max-width:680px;`;
const Form = styled.form`display:grid;gap:16px;max-width:760px;`;
const Hint = styled.p`margin:-8px 0 0;color:var(--secondary-text);font-size:10px;line-height:1.55`;
const Footer = styled.div`display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap`;
const OptionalResume = styled.div`display:flex;align-items:center;gap:8px;color:var(--secondary-text);font-size:11px;`;

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: user.name || "",
      currentStatus: user.currentStatus || "",
      targetRole: user.targetRole || "",
      experienceLevel: user.experienceLevel || "student",
      skills: (user.skills || []).map((skill) => skill.name).join(", "),
    },
  });

  async function onSubmit(values) {
    setServerError("");
    const skills = [...new Set(values.skills.split(",").map((skill) => skill.trim()).filter(Boolean))]
      .slice(0, 30)
      .map((name) => ({ name }));
    try {
      const response = await api.patch("/auth/profile", {
        name: values.name.trim(),
        currentStatus: values.currentStatus.trim(),
        targetRole: values.targetRole.trim(),
        experienceLevel: values.experienceLevel,
        skills,
        onboardingCompleted: true,
      });
      setUser(response.data.data.user);
      navigate("/app/dashboard", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Page>
      <PageHeader>
        <Intro>
          <Subtitle>YOUR STARTING POINT</Subtitle>
          <Title>Let’s make this about you.</Title>
          <Subtitle>A few details help shape the questions, practice, and career guidance you’ll see. Your skill levels are never guessed from a resume.</Subtitle>
        </Intro>
      </PageHeader>
      <Card>
        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          {serverError && <ErrorBanner role="alert">{serverError}</ErrorBanner>}
          <Field>What should we call you?<Input autoComplete="name" {...register("name", { required: "Enter your name.", minLength: { value: 2, message: "Use at least 2 characters." }, maxLength: 80 })} />{errors.name && <FormError>{errors.name.message}</FormError>}</Field>
          <Field>What are you currently studying or doing?<Input placeholder="Computer science student, recent graduate…" {...register("currentStatus", { required: "Tell us what you’re doing now.", maxLength: 120 })} />{errors.currentStatus && <FormError>{errors.currentStatus.message}</FormError>}</Field>
          <Field>Which role are you preparing for?<Input placeholder="Frontend Developer" {...register("targetRole", { required: "Choose your target role.", minLength: { value: 2, message: "Use at least 2 characters." }, maxLength: 100 })} />{errors.targetRole && <FormError>{errors.targetRole.message}</FormError>}</Field>
          <Field>How would you describe your experience level?<Select {...register("experienceLevel", { required: true })}><option value="student">Student</option><option value="fresher">Fresher / new graduate</option><option value="junior">Early career</option><option value="mid">Experienced</option></Select></Field>
          <Field>Which skills have you worked with?<TextArea placeholder="React, JavaScript, CSS, SQL…" {...register("skills", { maxLength: 1200 })} />{errors.skills && <FormError>Keep this list under 1,200 characters.</FormError>}</Field>
          <Hint>Separate skills with commas. You’ll be able to self-assess them later; listing a skill here does not assign a proficiency score.</Hint>
          <Footer>
            <OptionalResume><FiFileText /> Add your resume after this step.</OptionalResume>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save and continue"} <FiArrowRight /></Button>
          </Footer>
        </Form>
      </Card>
    </Page>
  );
}
