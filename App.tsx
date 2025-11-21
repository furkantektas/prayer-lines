import React, { useState } from 'react';
import Scene from './components/EarthScene';
import { Overlay } from './components/Overlay';

function App() {
  const [isAutoRotate, setIsAutoRotate] = useState(true);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none font-sans text-white">
      <Scene isAutoRotate={isAutoRotate} />
      <Overlay isAutoRotate={isAutoRotate} onToggleRotate={() => setIsAutoRotate(!isAutoRotate)} />
    </div>
  );
}

export default App;