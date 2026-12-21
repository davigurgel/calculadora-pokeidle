import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';
import styles from './Footer.module.css';

const POKEAPI_URL = 'https://pokeapi.co';
const REPOSITORY_URL = 'https://github.com/davigurgel/calculadora-pokeidle';
const COPYRIGHT_YEAR = 2026;

type ExternalLinkProps = {
  href: string;
  children?: ReactNode; // o texto do link vem da tradução, pelo Trans
};

const ExternalLink = ({ href, children }: ExternalLinkProps) => (
  <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

// Rodapé de todas as abas: de onde vêm as imagens, os avisos de marca e a licença do código.
const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.content}>
      <p><Trans i18nKey="footer.sprites" components={{ pokeapi: <ExternalLink href={POKEAPI_URL} /> }} /></p>
      <p><Trans i18nKey="footer.trademark" /></p>
      <p><Trans i18nKey="footer.unofficial" /></p>
      <p>
        <Trans
          i18nKey="footer.copyright" values={{ year: COPYRIGHT_YEAR }}
          components={{ repository: <ExternalLink href={REPOSITORY_URL} /> }}
        />
      </p>
    </div>
  </footer>
);

export default Footer;
