import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import AuthPage from './AuthPage';

const LandingPage = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Particle animation config for background
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 10 + 5,
    duration: Math.random() * 20 + 10
  }));

  // Handle file input trigger and drag-and-drop
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files?.length > 0) {
      const file = e.dataTransfer.files[0];
      await processUpload(file);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files?.length > 0) {
      const file = e.target.files[0];
      await processUpload(file);
    }
  };

  const processUpload = async (file) => {
    // Check file type
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx')) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }

    // Check file size (limit to 16MB)
    if (file.size > 16 * 1024 * 1024) {
      toast.error('File size exceeds 16MB limit');
      return;
    }

    try {
      setIsUploading(true);
      toast.loading('Analyzing your resume...', { id: 'upload' });

      const formData = new FormData();
      formData.append('resume', file);

      const response = await axios.post('http://localhost:5000/parse-resume', formData);

      if (response.data) {
        toast.success('Resume uploaded successfully!', { id: 'upload' });

        // Store the resume data and navigate to dashboard
        localStorage.setItem('resumeData', JSON.stringify(response.data));

        // Simulate a brief delay for the AI processing animation
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed', { id: 'upload' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoginClick = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const handleSignUpClick = () => {
    setAuthMode('register');
    setShowAuthModal(true);
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050b18] to-[#0f172a] text-white relative overflow-hidden font-['Poppins',sans-serif]">
      <Toaster position="top-right" />

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md mx-4">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <AuthPage
              initialMode={authMode}
              onAuthSuccess={handleAuthSuccess}
              onToggleMode={(mode) => setAuthMode(mode)}
            />
          </div>
        </div>
      )}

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
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(66, 230, 245, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(66, 230, 245, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          backgroundPosition: '-1px -1px'
        }}
      />

      {/* Header */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center"
        >
          <span className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-500">
            CareerAI
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center space-x-4"
        >

        </motion.div>
      </header>

      {/* Main content */}
      <main className="relative z-10 container mx-auto px-4 py-16 flex flex-col lg:flex-row items-center justify-between h-[80vh]">
        {/* Left column - Hero text */}
        <motion.div
          className="lg:w-1/2 mb-12 lg:mb-0 text-center lg:text-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Let <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-500">AI</span> Guide Your Career Path
          </h1>

          <p className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0">
            Upload your resume and unlock powerful insights. Our AI analyzes your profile to provide personalized career guidance.
          </p>

          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={triggerFileInput}
              disabled={isUploading}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-teal-400 to-blue-500 text-white font-medium shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all"
            >
              Get Started
            </motion.button>

            <button
              onClick={"#"}
              className="px-8 py-3 rounded-full border border-white/30 hover:bg-white/10 transition-colors"
            >
              Learn More
            </button>
          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto lg:mx-0">
            {[
              { icon: "🎯", text: "AI-Powered Insights" },
              { icon: "💼", text: "Job Match Analysis" },
              { icon: "🚀", text: "Career Progression" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.2, duration: 0.6 }}
                className="flex items-center p-3 rounded-xl bg-white/5 backdrop-blur-lg border border-white/10"
              >
                <span className="text-xl mr-3">{feature.icon}</span>
                <span className="text-sm font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right column - Resume upload */}
        <motion.div
          className="lg:w-5/12"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div
            className={`
              w-full aspect-[4/3] rounded-2xl border-2 ${isDragging ? 'border-teal-400' : 'border-white/20'} 
              bg-black/20 backdrop-blur-xl flex flex-col items-center justify-center p-8 relative overflow-hidden
              transition-all duration-300 shadow-xl ${isDragging ? 'shadow-teal-500/30' : 'shadow-blue-500/10'}
            `}
            onClick={triggerFileInput}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Glowing effect */}
            <div
              className={`absolute inset-0 bg-gradient-to-r from-teal-400/30 to-blue-500/30 blur-3xl rounded-full scale-90 opacity-0 
                ${isDragging ? 'animate-pulse opacity-30' : ''} transition-opacity duration-300`}
            />

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              disabled={isUploading}
            />

            {isUploading ? (
              <div className="relative z-10 flex flex-col items-center">
                {/* Circular loading animation */}
                <div className="h-20 w-20 rounded-full border-b-2 border-t-2 border-teal-400 animate-spin mb-6"></div>
                <div className="space-y-2 text-center">
                  <p className="text-xl font-medium">Analyzing Resume</p>
                  <p className="text-gray-400 text-sm">Our AI is processing your document...</p>
                </div>
              </div>
            ) : (
              <div className="relative z-10 flex flex-col items-center text-center">
                <motion.div
                  className="h-20 w-20 mb-6 rounded-full bg-white/10 flex items-center justify-center"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <svg className="h-10 w-10 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </motion.div>

                <h2 className="text-2xl font-bold mb-2">Upload Your Resume</h2>
                <p className="text-gray-400 mb-5">Drag & drop your resume file here or click to browse</p>

                <span className="text-xs text-gray-500">
                  Supported formats: PDF, DOCX (Max 16MB)
                </span>
              </div>
            )}
          </div>

          {/* Trust indicators */}
          <div className="mt-8 flex justify-center space-x-4 text-gray-400 text-sm">
            <div className="flex items-center">
              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Secure Upload
            </div>
            <div className="flex items-center">
              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Instant Analysis
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default LandingPage;