import React from 'react';
import { Form, Input, Button } from 'antd';
import { FiUser, FiLock, FiShield } from 'react-icons/fi';
import { useLogin } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';

const Login: React.FC = () => {
  const login = useLogin();
  const { t } = useTranslation();

  return (
    <div className="login-page">
      <div className="login-form-panel">
        <div className="login-form-panel__inner">
          <span className="z-logo">
            <img src="/logo.svg" alt="" className="z-logo__mark" style={{ width: 48, height: 48 }} />
            <span className="z-logo__text">
              <span className="z-logo__name" style={{ fontSize: 24 }}>{t('common.appName')}</span>
              <span className="z-logo__tagline">{t('common.tagline')}</span>
            </span>
          </span>
          <p className="text-sm text-muted-foreground mt-3 mb-8">{t('login.subtitle')}</p>
          <Form layout="vertical" onFinish={(values) => login.mutate(values)} autoComplete="on">
            <Form.Item name="identifier" label={t('login.identifier')} rules={[{ required: true, whitespace: true }]}>
              <Input
                size="large"
                dir="ltr"
                autoComplete="username"
                prefix={<FiUser className="text-muted-foreground" />}
                placeholder={t('login.identifierPlaceholder')}
              />
            </Form.Item>
            <Form.Item name="password" label={t('login.password')} rules={[{ required: true }]}>
              <Input.Password
                size="large"
                dir="ltr"
                autoComplete="current-password"
                prefix={<FiLock className="text-muted-foreground" />}
                placeholder={t('login.passwordPlaceholder')}
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={login.isPending}>
              {t('login.submit')}
            </Button>
          </Form>
        </div>
      </div>

      <div className="login-brand-panel">
        <div className="login-brand-panel__content">
          <span className="login-brand-panel__eyebrow">
            <FiShield size={13} /> {t('login.brandEyebrow')}
          </span>
          <h2 className="login-brand-panel__title">{t('login.brandTitle')}</h2>
          <p className="login-brand-panel__desc">{t('login.brandDesc')}</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
