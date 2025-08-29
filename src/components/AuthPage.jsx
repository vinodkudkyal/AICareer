import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Login from './Login';
import Register from './Register';

export default function AuthPage() {
  const [isLoginActive, setIsLoginActive] = useState(true);

  const toggleForm = () => {
    setIsLoginActive(!isLoginActive);
  };

  // Particle animation config for background
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 8 + 4,
    duration: Math.random() * 15 + 8
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050b18] to-[#0f172a] text-white relative overflow-hidden font-['Poppins',sans-serif] flex items-center justify-center p-4">
      {/* Animated background particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-r from-teal-400/20 to-blue-500/20 blur-xl"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            x: [0, Math.random() * 100 - 50, 0],
            y: [0, Math.random() * 100 - 50, 0],
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(66, 230, 245, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(66, 230, 245, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          backgroundPosition: '-1px -1px'
        }}
      />

      {/* Main container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-5xl bg-black/20 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/10 border border-white/10 overflow-hidden"
        style={{ height: '650px' }}
      >
        {/* Glowing border effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-teal-400/20 to-blue-500/20 blur-2xl rounded-3xl scale-95 opacity-50" />
        
        <div className="relative z-10 flex h-full">
          {/* Form Container */}
          <div className={`w-1/2 transition-all duration-700 ease-in-out ${
            isLoginActive ? 'translate-x-0' : 'translate-x-full'
          }`}>
            <div className="h-full p-10 flex flex-col">
              {isLoginActive ? (
                <Login toggleForm={toggleForm} />
              ) : (
                <Register toggleForm={toggleForm} />
              )}
            </div>
          </div>

          {/* Overlay Panel */}
          <div className={`absolute top-0 w-1/2 h-full transition-all duration-700 ease-in-out flex items-center justify-center ${
            isLoginActive 
              ? 'left-1/2 bg-gradient-to-br from-teal-400/10 to-blue-500/10' 
              : 'left-0 bg-gradient-to-br from-blue-500/10 to-teal-400/10'
          } backdrop-blur-sm`}>
            {/* Animated background for overlay */}
            <div className="absolute inset-0">
              {Array.from({ length: 8 }, (_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full bg-gradient-to-r from-teal-400/20 to-blue-500/20 blur-xl"
                  style={{
                    width: Math.random() * 60 + 20,
                    height: Math.random() * 60 + 20,
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    x: [0, Math.random() * 50 - 25, 0],
                    y: [0, Math.random() * 50 - 25, 0],
                    scale: [1, 1.1, 1],
                    opacity: [0.1, 0.3, 0.1],
                  }}
                  transition={{
                    duration: Math.random() * 10 + 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>

            <motion.div
              key={isLoginActive ? 'login' : 'register'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center p-8 relative z-10"
            >
              <motion.div
                className="mb-6"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-teal-400/20 to-blue-500/20 backdrop-blur-lg border border-white/20 flex items-center justify-center">
                  {isLoginActive ? (
                    <svg className="w-10 h-10 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  ) : (
                    <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  )}
                </div>
              </motion.div>

              <h1 className="text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-500">
                {isLoginActive ? 'New Here?' : 'Welcome Back!'}
              </h1>
              
              <p className="mb-8 text-gray-300 leading-relaxed max-w-sm mx-auto">
                {isLoginActive 
                  ? 'Create your account and unlock the power of AI-driven career insights. Start your journey with us today.' 
                  : 'Sign in to continue your career journey. Access your personalized dashboard and AI recommendations.'
                }
              </p>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleForm}
                className="px-8 py-3 rounded-full border-2 border-white/30 hover:border-white/50 bg-white/5 hover:bg-white/10 backdrop-blur-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                {isLoginActive ? 'CREATE ACCOUNT' : 'SIGN IN'}
              </motion.button>

              {/* Features */}
              <div className="mt-8 space-y-3">
                {(isLoginActive 
                  ? ['🚀 AI Career Analysis', '📊 Skill Assessment', '🎯 Job Matching']
                  : ['💼 Your Dashboard', '📈 Progress Tracking', '🔍 New Opportunities']
                ).map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                    className="flex items-center justify-center text-sm text-gray-400"
                  >
                    <span>{feature}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        
      </motion.div>
    </div>
  );
}