import React from 'react';
import { Form, Input, Button } from 'antd';
import { FiUser, FiLock, FiShield, FiGlobe, FiMoon, FiSun, FiUsers, FiFlag, FiActivity } from 'react-icons/fi';
import { useLogin } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { useThemeMode } from '@/hooks/useThemeMode';
import { ZLogo } from '@/components/brand/ZMark';
import { BrandBackdrop } from '@/components/brand/BrandBackdrop';

/** Sign-in, in the app's language: the Z lockup, filled fields, pill button; the brand panel is the app's splash. */
const Login: React.FC = () => {
  const login = useLogin();
  const { t, language, setLanguage } = useTranslation();
  const { isDark, toggle } = useThemeMode();

  const tiles = [
    { icon: <FiUsers />, title: t('login.tiles.people'), text: t('login.tiles.peopleText') },
    { icon: <FiFlag />, title: t('login.tiles.review'), text: t('login.tiles.reviewText') },
    { icon: <FiActivity />, title: t('login.tiles.insight'), text: t('login.tiles.insightText') },
  ];

  return (
    <div className="z-login">
      <div className="z-login__form-side">
        <div className="z-login__lang">
          <button type="button" className="z-lang-pill" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
            <FiGlobe size={16} />
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <button type="button" className="z-round-btn" onClick={toggle} aria-label={t('header.darkMode')}>
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
        </div>

        <div className="z-login__form">
          <ZLogo size={56} caption={t('common.adminCaption')} />
          <h1 className="z-login__title">{t('login.welcome')}</h1>
          <p className="z-login__subtitle">{t('login.subtitle')}</p>

          <Form layout="vertical" size="large" requiredMark={false} onFinish={(values) => login.mutate(values)} autoComplete="on">
            <Form.Item name="identifier" label={t('login.identifier')} rules={[{ required: true, whitespace: true, message: t('form.required') }]}>
              <Input dir="ltr" autoComplete="username" prefix={<FiUser color="var(--z-muted)" />} placeholder={t('login.identifierPlaceholder')} />
            </Form.Item>
            <Form.Item name="password" label={t('login.password')} rules={[{ required: true, message: t('form.required') }]}>
              <Input.Password dir="ltr" autoComplete="current-password" prefix={<FiLock color="var(--z-muted)" />} placeholder={t('login.passwordPlaceholder')} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={login.isPending} className="z-login__submit">
              {t('login.submit')}
            </Button>
          </Form>

          <div className="z-login__note">
            <FiShield /> {t('login.note')}
          </div>
        </div>
      </div>

      <aside className="z-login__brand">
        <BrandBackdrop className="z-login__backdrop" />
        <div className="z-login__brand-top">
          <span className="z-login__eyebrow">
            <FiShield size={13} /> {t('login.brandEyebrow')}
          </span>
        </div>

        <div className="z-login__headline">
          <ZLogo size={132} stacked onDark />
          <h2>
            {t('login.brandTitle1')} <em>{t('login.brandTitleAccent')}</em>
            <br />
            {t('login.brandTitle2')}
          </h2>
          <p>{t('login.brandDesc')}</p>
        </div>

        <div className="z-login__tiles">
          {tiles.map((tile) => (
            <div className="z-login__tile" key={tile.title}>
              <span className="z-login__tile-icon">{tile.icon}</span>
              <div className="z-login__tile-title">{tile.title}</div>
              <div className="z-login__tile-text">{tile.text}</div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};

export default Login;
