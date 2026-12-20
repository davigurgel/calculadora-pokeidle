import styles from './Header.module.css';

const Header = () => (
  <>
    <h1 className={styles.title}>Calculadora PokeIdle</h1>
    <p className={styles.sub}>
      Cole a ficha de cada pokemon e compare os stats no mesmo nível, com o nível comprimido do PvP ou no nível real.
    </p>
  </>
);

export default Header;
