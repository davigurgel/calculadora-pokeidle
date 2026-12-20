import styles from './Header.module.css';

const Header = () => (
  <>
    <h1 className={styles.title}>Calculadora PokeIdle</h1>
    <p className={styles.sub}>Compare pokemon e calcule o XP até o seu próximo objetivo.</p>
  </>
);

export default Header;
