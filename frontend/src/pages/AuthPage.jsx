import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { FiArrowLeft, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";
import { Button, ErrorBanner, Field, FormError, Input } from "../components/ui.jsx";

const Screen = styled.main`min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(380px,.82fr);background:var(--bg);@media(max-width:780px){grid-template-columns:1fr}`;
const BrandPanel = styled.section`
  min-height: 100vh;
  padding: 38px clamp(25px,7vw,100px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: var(--text);
  background: var(--surface);
  border-right: 1px solid var(--border);
  @media(max-width:780px){display:none}
`;
const Brand = styled(Link)`display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;font-size:19px;font-weight:800;letter-spacing:-.7px`;
const Mark = styled.span`width:34px;height:34px;border-radius:11px;background:#8B7CFF24;color:var(--primary);display:grid;place-items:center`;
const BrandMessage = styled.div`max-width:470px;h1{font-size:clamp(35px,5vw,58px);letter-spacing:-2px;line-height:1.07;margin:0 0 15px}p{max-width:380px;color:var(--secondary-text);font-size:14px;line-height:1.75;margin:0}`;
const BrandFoot = styled.p`font-size:10px;color:var(--teal)`;
const FormSide = styled.section`min-height:100vh;padding:32px 26px;display:grid;place-items:center;background:var(--bg)`;
const FormWrap = styled.div`width:min(100%,390px)`;
const Back = styled(Link)`display:inline-flex;align-items:center;gap:7px;margin-bottom:32px;color:var(--secondary-text);font-size:11px;text-decoration:none;&:hover{color:var(--text)}`;
const FormTitle = styled.h1`margin:0 0 7px;color:var(--text);font-size:27px;letter-spacing:-1px`;
const Lead = styled.p`margin:0 0 23px;color:var(--secondary-text);font-size:12px;line-height:1.6`;
const Form = styled.form`display:grid;gap:14px`;
const FieldBlock = styled.div`display:grid;gap:6px`;
const Bottom = styled.p`margin:18px 0 0;text-align:center;color:var(--secondary-text);font-size:11px`;
const FinePrint = styled.p`margin:14px 0 0;color:#697387;font-size:9px;line-height:1.5;text-align:center`;

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, loading, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const { register: bind, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  if (loading) return null;
  if (user) return <Navigate to={user.onboardingCompleted ? "/app/dashboard" : "/app/onboarding"} replace />;

  async function onSubmit(values) {
    setServerError("");
    try {
      if (isRegister) {
        const { confirmPassword, ...account } = values;
        const nextUser = await register(account);
        navigate(nextUser.onboardingCompleted ? "/app/dashboard" : "/app/onboarding", { replace: true });
      } else {
        const nextUser = await login({ email: values.email, password: values.password });
        const destination = nextUser.onboardingCompleted ? (location.state?.from || "/app/dashboard") : "/app/onboarding";
        navigate(destination, { replace: true });
      }
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Screen>
      <BrandPanel>
        <Brand to="/"><Mark>✦</Mark> InterviewIQ</Brand>
        <BrandMessage>
          <h1>{isRegister ? "A little practice changes everything." : "Your next step is closer than you think."}</h1>
          <p>Prepare with a coach that listens to your story, helps you find your words, and celebrates the work you put in.</p>
        </BrandMessage>
        <BrandFoot><FiCheckCircle /> A calmer way to get interview-ready</BrandFoot>
      </BrandPanel>
      <FormSide>
        <FormWrap>
          <Back to="/"><FiArrowLeft /> Back to InterviewIQ</Back>
          <FormTitle>{isRegister ? "Create your account" : "Welcome back"}</FormTitle>
          <Lead>{isRegister ? "Start building confidence for your next opportunity." : "Sign in to pick up where you left off."}</Lead>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            {serverError && <ErrorBanner role="alert">{serverError}</ErrorBanner>}
            {isRegister && <FieldBlock><Field>Full name<Input autoComplete="name" placeholder="Alex Morgan" {...bind("name", { required: "Enter your name.", minLength: { value: 2, message: "Use at least 2 characters." }, maxLength: 80 })} /></Field>{errors.name && <FormError>{errors.name.message}</FormError>}</FieldBlock>}
            <FieldBlock><Field>Email address<Input type="email" autoComplete="email" placeholder="you@example.com" {...bind("email", { required: "Enter your email.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." } })} /></Field>{errors.email && <FormError>{errors.email.message}</FormError>}</FieldBlock>
            <FieldBlock><Field>Password<Input type="password" autoComplete={isRegister ? "new-password" : "current-password"} placeholder="At least 8 characters" {...bind("password", { required: "Enter your password.", minLength: { value: 8, message: "Use at least 8 characters." }, maxLength: 128 })} /></Field>{errors.password && <FormError>{errors.password.message}</FormError>}</FieldBlock>
            {isRegister && <FieldBlock><Field>Confirm password<Input type="password" autoComplete="new-password" placeholder="Repeat your password" {...bind("confirmPassword", { required: "Confirm your password.", validate: (value) => value === watch("password") || "Passwords do not match." })} /></Field>{errors.confirmPassword && <FormError>{errors.confirmPassword.message}</FormError>}</FieldBlock>}
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Log in"} {!isSubmitting && <FiArrowRight />}</Button>
          </Form>
          <Bottom>{isRegister ? "Already have an account? " : "New to InterviewIQ? "}<Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></Bottom>
          <FinePrint>Your account and practice history are private to you.</FinePrint>
        </FormWrap>
      </FormSide>
    </Screen>
  );
}
