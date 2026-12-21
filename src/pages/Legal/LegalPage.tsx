import React, { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Button, Skeleton } from 'antd';
import { FiAlertCircle, FiClock, FiFileText, FiGlobe, FiMoon, FiRefreshCw, FiShield, FiSun } from 'react-icons/fi';
import { isNotFoundError } from '@/config/api';
import { useBi, usePublicPage } from '@/hooks/resources';
import { useThemeMode } from '@/hooks/useThemeMode';
import { useTranslation } from '@/hooks/useTranslation';
import { ZLogo, ZMark } from '@/components/brand/ZMark';
import { formatLongDate } from '@/utils/format';
import { LEGAL_SLUGS, type LegalSlug } from './slugs';

const ICONS: Record<LegalSlug, React.ReactNode> = { terms: <FiFileText />, privacy: <FiShield /> };

/** One capture group: web links (not ending in punctuation) and email addresses. */
const LINK_RE = /(https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]،؛]|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/;

/**
 * The text is plain (a textarea in Pages): a blank line separates blocks, and a block whose first line is short and
 * has no final punctuation is a section — that line is its title (the backend's support/legal_texts.py is written so).
 */
const isTitleLine = (line: string) => line.length <= 80 && !/[.:;,!?؟،؛)]$/.test(line);

function renderBody(body: string): React.ReactNode[] {
  return body.split(/\n\s*\n/).map((block, i) => {
    const [first, ...rest] = block.trim().split('\n');
    if (rest.length && isTitleLine(first.trim())) {
      return (
        <section key={i}>
          <h2>{linkify(first.trim())}</h2>
          <p>{linkify(rest.join('\n').trim())}</p>
        </section>
      );
    }
    return <p key={i}>{linkify(block.trim())}</p>;
  });
}

/** Plain text with its links and email addresses clickable (React escapes the rest). */
function linkify(text: string): React.ReactNode[] {
  return text.split(LINK_RE).map((part, i) => {
    if (i % 2 === 0) return part;
    const web = part.startsWith('http');
    return (
      <a key={i} href={web ? part : `mailto:${part}`} dir="ltr" {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {part}
      </a>
    );
  });
}

/**
 * The terms and privacy policy for anyone with the link: no sign-in, read from the page the app opens
 * (`/api/v1/pages/<slug>/`, edited in Pages), so the store listings can point here. `?lang=en|ar` picks the
 * language; switching it keeps the link in step.
 */
const LegalPage: React.FC<{ slug: LegalSlug }> = ({ slug }) => {
  const { t, language, setLanguage } = useTranslation();
  const { isDark, toggle } = useThemeMode();
  const bi = useBi();
  const { search } = useLocation();
  const [params, setParams] = useSearchParams();
  const page = usePublicPage(slug);

  const requested = params.get('lang');
  useEffect(() => {
    if ((requested === 'ar' || requested === 'en') && requested !== language) setLanguage(requested);
  }, [requested, language, setLanguage]);

  const switchLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    setParams(
      (current) => {
        current.set('lang', next);
        return current;
      },
      { replace: true },
    );
  };

  const title = (page.data && bi(page.data.title)) || t(`legal.${slug}`);
  const body = page.data ? bi(page.data.body).trim() : '';
  const updated = formatLongDate(page.data?.updated_at, language);

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · Z`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  let content: React.ReactNode;
  if (page.isLoading) {
    content = <Skeleton active title={false} paragraph={{ rows: 9, width: ['100%', '96%', '88%', '100%', '72%', '100%', '94%', '85%', '60%'] }} />;
  } else if (page.isError && !isNotFoundError(page.error)) {
    content = (
      <div className="z-legal__state">
        <span className="z-tile z-tile--red">
          <FiAlertCircle />
        </span>
        <div className="z-legal__state-title">{t('legal.loadFailed')}</div>
        <div className="z-legal__state-text">{t('legal.loadFailedText')}</div>
        <Button icon={<FiRefreshCw />} loading={page.isFetching} onClick={() => page.refetch()}>
          {t('legal.retry')}
        </Button>
      </div>
    );
  } else if (!body) {
    // Like the app: a page not written yet is "not published", not a broken link.
    content = (
      <div className="z-legal__state">
        <span className="z-tile z-tile--green">{ICONS[slug]}</span>
        <div className="z-legal__state-title">{t('legal.emptyTitle')}</div>
        <div className="z-legal__state-text">{t('legal.emptyText')}</div>
      </div>
    );
  } else {
    content = <div className="z-legal__body">{renderBody(body)}</div>;
  }

  return (
    <div className="z-legal">
      <header className="z-legal__bar">
        <div className="z-legal__bar-inner">
          <ZLogo size={38} />
          <div className="z-legal__tools">
            {/* Narrow screens hide the label (theme.css), so the button carries its name. */}
            <button type="button" className="z-lang-pill" onClick={switchLanguage} aria-label={language === 'ar' ? 'English' : 'العربية'}>
              <FiGlobe size={16} />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <button type="button" className="z-round-btn" onClick={toggle} aria-label={t('header.darkMode')}>
              {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="z-legal__main">
        <section className="z-legal__hero">
          <ZMark size={150} className="z-legal__hero-mark" />
          <div className="z-legal__hero-body">
            <span className="z-hero__eyebrow">
              {ICONS[slug]} {t('legal.eyebrow')}
            </span>
            <h1 className="z-legal__title">{title}</h1>
            {updated && (
              <p className="z-legal__updated">
                <FiClock /> {t('legal.updated', { date: updated })}
              </p>
            )}
          </div>
        </section>

        <nav className="z-legal__tabs" aria-label={t('legal.nav')}>
          {LEGAL_SLUGS.map((s) => (
            <Link
              key={s}
              to={`/${s}${search}`}
              className={`admin-pill${s === slug ? ' admin-pill--active' : ''}`}
              aria-current={s === slug ? 'page' : undefined}
            >
              {ICONS[s]} {t(`legal.${s}`)}
            </Link>
          ))}
        </nav>

        <article className="z-legal__card">{content}</article>

        <footer className="z-legal__footer">
          {/* Isolated, so the Latin name and the year keep their order inside Arabic text. */}
          <bdi dir="ltr">© {new Date().getFullYear()} Z Building Connections</bdi> · {t('legal.rights')}
        </footer>
      </main>
    </div>
  );
};

export default LegalPage;
