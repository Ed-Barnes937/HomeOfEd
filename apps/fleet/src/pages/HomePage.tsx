import { BoardCanvas } from '../board/BoardCanvas.tsx'
import styles from './HomePage.module.scss'

export function HomePage() {
  return (
    <main className={styles.home}>
      <BoardCanvas />
    </main>
  )
}
