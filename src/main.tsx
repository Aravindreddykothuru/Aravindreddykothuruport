import { createRoot } from 'react-dom/client';
import '@fontsource/anton';
import '@fontsource-variable/inter-tight';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './styles.css';
import './engine/director';
import { Stage } from './components/Stage';
import { Cursor, Hud, Preloader } from './components/Chrome';
import { Hero } from './scenes/Hero';
import { About } from './scenes/About';
import { Work } from './scenes/Work';
import { Journey } from './scenes/Journey';
import { Skills } from './scenes/Skills';
import { Awards } from './scenes/Awards';
import { Contact } from './scenes/Contact';

function App() {
  return (
    <>
      <Stage />
      <main>
        <Hero />
        <About />
        <Work />
        <Journey />
        <Skills />
        <Awards />
        <Contact />
      </main>
      <Hud />
      <Cursor />
      <Preloader />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
