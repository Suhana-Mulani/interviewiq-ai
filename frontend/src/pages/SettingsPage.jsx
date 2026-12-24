import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { FiAlertTriangle, FiSave, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Field, FormError, Input, Page, PageHeader, Subtitle, TextArea, Title } from "../components/ui.jsx";

const Form = styled.form`display:grid;gap:14px;max-width:680px`;
const Danger = styled(Card)`border-color:#65383D;background:#171214;`;
const DangerTitle = styled.h2`display:flex;align-items:center;gap:8px;margin:0 0 8px;color:var(--danger);font-size:13px`;
const DangerText = styled.p`color:var(--secondary-text);font-size:10px;line-height:1.6;margin:0 0 14px`;
const DangerForm = styled.form`display:grid;grid-template-columns:1fr 1fr auto;align-items:end;gap:10px;@media(max-width:750px){grid-template-columns:1fr}`;
const DangerButton = styled(Button)`border-color:#65383D;background:#351B20;color:#F2A5A5;&:hover:not(:disabled){background:#482229}`;
const ProfileTitle = styled.h2`margin:0;font-size:14px;`;
const ProfileNote = styled.small`color:var(--secondary-text);font-size:9px;`;
const DeleteError = styled(ErrorBanner)`margin-bottom:12px;`;

export default function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: user.name,
      email: user.email,
      currentStatus: user.currentStatus || "",
      targetRole: user.targetRole || "",
      skills: (user.skills || []).map((skill) => skill.name).join(", "),
    },
  });

  async function save(values) {
    setError("");
    const previous = new Map((user.skills || []).map((skill) => [skill.name.toLowerCase(), skill]));
    const skills = [...new Set(values.skills.split(",").map((skill) => skill.trim()).filter(Boolean))]
      .slice(0, 30)
      .map((name) => previous.get(name.toLowerCase()) || { name });
    try {
      const response = await api.patch("/auth/profile", {
        name: values.name.trim(),
        currentStatus: values.currentStatus.trim(),
        targetRole: values.targetRole.trim(),
        skills,
      });
      setUser(response.data.data.user);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function removeAccount(event) {
    event.preventDefault();
    setDeleteError("");
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") || "");
    const confirmation = String(formData.get("confirmation") || "");
    if (confirmation !== "DELETE") {
      setDeleteError("Type DELETE exactly to confirm account removal.");
      return;
    }
    if (!window.confirm("Permanently delete your account and all InterviewIQ data?")) return;
    setBusy(true);
    try {
      await api.delete("/auth/account", { data: { password, confirmation } });
      logout();
      navigate("/", { replace: true });
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page>
      <PageHeader><div><Eyebrow>YOUR ACCOUNT</Eyebrow><Title>Profile settings</Title><Subtitle>Update your interview context and manage your account data.</Subtitle></div></PageHeader>
      <Card>
        <Form onSubmit={handleSubmit(save)} noValidate>
          <ProfileTitle>Candidate profile</ProfileTitle>
          {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
          <Field>Full name<Input autoComplete="name" {...register("name", { required: "Enter your name.", minLength: { value: 2, message: "Use at least 2 characters." }, maxLength: 80 })} />{errors.name && <FormError>{errors.name.message}</FormError>}</Field>
          <Field>Email address<Input type="email" disabled {...register("email")} /></Field>
          <Field>Current study or work status<Input maxLength={120} {...register("currentStatus", { maxLength: 120 })} /></Field>
          <Field>Target role<Input maxLength={100} {...register("targetRole", { maxLength: 100 })} /></Field>
          <Field>Skills you’ve worked with<TextArea maxLength={1200} {...register("skills", { maxLength: 1200 })} /></Field>
          <ProfileNote>Comma-separated. Existing self-assessments are preserved for skills you keep.</ProfileNote>
          <Button type="submit" disabled={isSubmitting}><FiSave /> {isSubmitting ? "Saving…" : "Save profile"}</Button>
        </Form>
      </Card>
      <Danger>
        <DangerTitle><FiAlertTriangle /> Delete your account and data</DangerTitle>
        <DangerText>This permanently removes your profile, resume text, skill analyses, mentor chat, roadmaps, interviews, and reports. The API asks for your password and performs deletion in a database transaction.</DangerText>
        {deleteError && <DeleteError role="alert">{deleteError}</DeleteError>}
        <DangerForm onSubmit={removeAccount}>
          <Field>Password<Input name="password" type="password" autoComplete="current-password" required /></Field>
          <Field>Type DELETE to confirm<Input name="confirmation" autoComplete="off" required /></Field>
          <DangerButton type="submit" disabled={busy}>{busy ? "Deleting…" : "Delete account"} <FiTrash2 /></DangerButton>
        </DangerForm>
      </Danger>
    </Page>
  );
}
