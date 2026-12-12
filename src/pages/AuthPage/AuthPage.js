import { FormField } from '../../components/FormGrid/FormGrid';
import { useState } from 'react';
import Brand from '../../components/Brand/Brand';
import Button from '../../components/Button/Button';
import Checkbox from '../../components/Checkbox/Checkbox';
import Input from '../../components/Input/Input';
import './AuthPage.scss';

export default function AuthPage({ onLogin }) {
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const { login, password, remember } = event.currentTarget.elements;
    const next = {};
    if (!login.value.trim()) next.login = 'Введите логин';
    if (!password.value) next.password = 'Введите пароль';
    if (next.login || next.password) {
      setErrors(next);
      (next.login ? login : password).focus();
      return;
    }
    if (!onLogin(login.value.trim(), password.value, remember.checked)) {
      setErrors({ credentials: 'Неверный логин или пароль' });
      password.focus();
    }
  }

  function handleChange(event) {
    const { name } = event.target;
    if (errors[name] || errors.credentials) {
      setErrors({ ...errors, [name]: undefined, credentials: undefined });
    }
  }

  return (
    <form className="auth-page" aria-labelledby="auth-title" method="post"
      noValidate onSubmit={handleSubmit} onChange={handleChange}>
      <Brand large subtitle="Корпоративная информационная система" />
      <h1 id="auth-title">Вход в систему</h1>
      <FormField id="login" label="Логин">
        <Input id="login" name="login" autoComplete="username" required
          placeholder="Введите логин" error={errors.login} />
      </FormField>
      <FormField id="password" label="Пароль">
        <Input id="password" name="password" type="password" autoComplete="current-password"
          required placeholder="Введите пароль" error={errors.password} />
      </FormField>
      <Checkbox name="remember">Запомнить меня</Checkbox>
      <Button type="submit">Войти</Button>
      {errors.credentials && <p role="alert">{errors.credentials}</p>}
    </form>
  );
}
