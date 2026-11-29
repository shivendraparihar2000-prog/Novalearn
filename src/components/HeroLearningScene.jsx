import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import {
  BookOpen, Brain, CheckCircle2, GraduationCap,
  Sparkles, Target, UserRound
} from 'lucide-react';

export default function HeroLearningScene() {
  return (
    <div
      className="hero-learning-scene"
      aria-label="Interactive 3D learning network"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", `${((e.clientX - r.left) / r.width - .5) * 28}px`);
        e.currentTarget.style.setProperty("--py", `${((e.clientY - r.top) / r.height - .5) * 22}px`);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.setProperty("--px", "0px");
        e.currentTarget.style.setProperty("--py", "0px");
      }}
    >
      <div className="hero-space-glow"></div>
      <svg className="hero-network-lines" viewBox="0 0 900 430" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="networkGlow" x1="0" x2="1">
            <stop stopColor="#8b7dff" stopOpacity=".18" />
            <stop offset=".5" stopColor="#9edfff" stopOpacity=".95" />
            <stop offset="1" stopColor="#8c7bff" stopOpacity=".25" />
          </linearGradient>
        </defs>
        <ellipse cx="450" cy="210" rx="265" ry="92" transform="rotate(-12 450 210)" />
        <ellipse cx="450" cy="210" rx="225" ry="125" transform="rotate(27 450 210)" />
        <path d="M155 194 Q300 80 405 195 T720 143" />
        <path d="M190 310 Q340 210 450 210 T725 286" />
        <path d="M260 100 Q410 250 620 330" />
        <path d="M210 275 Q440 95 695 230" />
      </svg>
      <div className="hero-orb-canvas">
        <Canvas camera={{ position: [0, 0, 5.5], fov: 42 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.8} />
          <pointLight position={[2, 3, 4]} intensity={30} color="#a6dfff" />
          <pointLight position={[-3, -2, 2]} intensity={18} color="#6f6bff" />
          <Suspense fallback={null}>
            <Stars radius={24} depth={5} count={450} factor={2.1} fade speed={0.25} />
            <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.14}>
              <mesh>
                <sphereGeometry args={[1.02, 64, 64]} />
                <meshPhysicalMaterial
                  color="#6a9cff"
                  emissive="#173baf"
                  emissiveIntensity={0.48}
                  roughness={0.12}
                  metalness={0.12}
                  transmission={0.28}
                  thickness={1.2}
                  clearcoat={1}
                />
              </mesh>
              <mesh scale={1.12}>
                <sphereGeometry args={[1, 48, 48]} />
                <meshPhysicalMaterial
                  color="#8edfff"
                  transparent
                  opacity={0.13}
                  roughness={0.08}
                  metalness={0.15}
                  side={2}
                />
              </mesh>
              <mesh rotation={[0.42, 0.2, 0.12]}>
                <torusGeometry args={[1.34, 0.012, 12, 150]} />
                <meshStandardMaterial
                  color="#8be8ff"
                  emissive="#47bfff"
                  emissiveIntensity={2.3}
                />
              </mesh>
              <mesh rotation={[1.12, -0.3, 0.6]}>
                <torusGeometry args={[1.5, 0.009, 12, 150]} />
                <meshStandardMaterial
                  color="#9d8bff"
                  emissive="#6c57ff"
                  emissiveIntensity={2}
                />
              </mesh>
            </Float>
          </Suspense>
        </Canvas>
      </div>
      <div className="hero-book hero-book-open book-upper-left" aria-hidden="true">
        <span className="book-cover"></span>
        <span className="book-page page-left"><i></i><i></i><i></i></span>
        <span className="book-page page-right"><i></i><i></i><i></i></span>
      </div>
      <div className="hero-book hero-book-closed book-lower-left" aria-hidden="true">
        <span className="closed-cover"><GraduationCap size={34} /></span>
        <span className="closed-pages"></span>
      </div>
      <div className="hero-book hero-book-closed book-upper-right" aria-hidden="true">
        <span className="closed-cover"><BookOpen size={23} /></span>
        <span className="closed-pages"></span>
      </div>
      <div className="hero-book hero-book-open book-lower-right" aria-hidden="true">
        <span className="book-cover"></span>
        <span className="book-page page-left"><i></i><i></i><i></i><i></i></span>
        <span className="book-page page-right"><i></i><i></i><i></i><i></i></span>
      </div>
      <span className="hero-space-sphere sphere-teal"></span>
      <span className="hero-space-sphere sphere-violet"></span>
      <span className="hero-space-sphere sphere-blue"></span>
      <div className="hero-node node-personalized"><span><UserRound size={15} /></span><b>Personalized</b></div>
      <div className="hero-node node-tools"><span><Sparkles size={15} /></span><b>Learning Tools</b></div>
      <div className="hero-node node-goals"><span><Target size={15} /></span><b>Learning Goals</b></div>
      <div className="hero-node node-test"><span><CheckCircle2 size={15} /></span><b>Test Practice</b></div>
      <div className="hero-node node-topics"><span><BookOpen size={15} /></span><b>Learning Topics</b></div>
      <div className="hero-node node-master"><span><Brain size={15} /></span><b>Master Topics</b></div>
      <div className="hero-scene-caption"><span className="live-dot"></span> A learning ecosystem that evolves with you</div>
    </div>
  );
}
