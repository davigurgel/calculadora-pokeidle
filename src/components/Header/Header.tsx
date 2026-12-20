import styles from './Header.module.css';

const Header = () => (
  <>
    <h1 className={styles.title}>Calculadora PokeIdle</h1>
    <p className={styles.sub}>
      Compare pokemon e calcule o XP até o seu próximo objetivo no{' '}
      <a className={styles.link} href="https://pokeidle.io/?ref=82DYDX7" target="_blank" rel="noopener noreferrer">
        PokeIdle (pokeidle.io)
      </a>
      .
    </p>
  </>
);

export default Header;
