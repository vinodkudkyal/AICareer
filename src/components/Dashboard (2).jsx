import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line, Radar, Doughnut } from "react-chartjs-2";
import ErrorBoundary from "../components/ErrorBoundary";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

// Add this helper function at the top of your file or with other utilities
const formatLocation = (location) => {
  if (!location) return "Not provided";

  // If location is already a string
  if (typeof location === "string") return location;

  // If location is an object with city, state/province, country keys
  const parts = [];
  if (location.city) parts.push(location.city);
  if (location["state/province"]) parts.push(location["state/province"]);
  if (location.country) parts.push(location.country);

  return parts.length > 0 ? parts.join(", ") : "Not provided";
};

// Simple ProfileItem component for profile details
function ProfileItem({ icon, label, value }) {
  return (
    <div className="flex items-center space-x-3">
      <span className="text-sky-400">{icon}</span>
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-gray-400">{value}</p>
      </div>
    </div>
  );
}

function Dashboard() {
  // Core state
  const [user, setUser] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
  });
  const [resumeData, setResumeData] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Refs
  const fileInputRef = useRef(null);
  const notificationsRef = useRef(null);

  // UI state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      message: "New job recommendation based on your profile",
      time: "1h ago",
      read: false,
    },
    {
      id: 2,
      message: "Your resume analysis is complete",
      time: "1d ago",
      read: true,
    },
    {
      id: 3,
      message: "New course suggestion for skill development",
      time: "2d ago",
      read: false,
    },
  ]);

  // Swipeable cards state
  const [currentExperienceIndex, setCurrentExperienceIndex] = useState(0);

  // Get skill chart data from resume
  const getSkillChartData = () => {
    if (resumeData?.Skills && resumeData.Skills.length > 0) {
      // Take top 5 skills with highest level
      const topSkills = [...resumeData.Skills]
        .sort((a, b) => b.level - a.level)
        .slice(0, 5);

      // Create colors array matching the skills
      const colors = [
        "rgba(45, 212, 191, 0.8)", // teal-400
        "rgba(56, 189, 248, 0.8)", // sky-400
        "rgba(79, 70, 229, 0.8)", // indigo-600
        "rgba(168, 85, 247, 0.8)", // purple-500
        "rgba(236, 72, 153, 0.8)", // pink-500
      ];

      return {
        labels: topSkills.map((item) => item.name),
        datasets: [
          {
            label: "Skill Level",
            data: topSkills.map((item) => item.level),
            backgroundColor: topSkills.map((_, i) => colors[i % colors.length]),
            borderWidth: 0,
            borderRadius: 6,
            maxBarThickness: 40,
          },
        ],
      };
    }

    // Default data if no skills in resume
    return {
      labels: ["JavaScript", "React", "Node.js", "Python", "UI/UX"],
      datasets: [
        {
          label: "Skill Level",
          data: [90, 85, 75, 70, 80],
          backgroundColor: [
            "rgba(45, 212, 191, 0.8)", // teal-400
            "rgba(56, 189, 248, 0.8)", // sky-400
            "rgba(79, 70, 229, 0.8)", // indigo-600
            "rgba(168, 85, 247, 0.8)", // purple-500
            "rgba(236, 72, 153, 0.8)", // pink-500
          ],
          borderWidth: 0,
          borderRadius: 6,
          maxBarThickness: 40,
        },
      ],
    };
  };

  // Get skill radar data
  const getSkillRadarData = () => {
    if (resumeData?.Skills && resumeData.Skills.length > 0) {
      const topSkills = [...resumeData.Skills]
        .sort((a, b) => b.level - a.level)
        .slice(0, 6);

      return {
        labels: topSkills.map((item) => item.name),
        datasets: [
          {
            label: "Your Skills",
            data: topSkills.map((item) => item.level),
            backgroundColor: "rgba(56, 189, 248, 0.2)",
            borderColor: "rgba(56, 189, 248, 0.8)",
            pointBackgroundColor: "rgba(56, 189, 248, 1)",
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: "rgba(56, 189, 248, 1)",
          },
        ],
      };
    }

    // Default radar data
    return {
      labels: [
        "JavaScript",
        "React",
        "Node.js",
        "Python",
        "UI/UX",
        "Communication",
      ],
      datasets: [
        {
          label: "Your Skills",
          data: [90, 85, 75, 70, 80, 85],
          backgroundColor: "rgba(56, 189, 248, 0.2)",
          borderColor: "rgba(56, 189, 248, 0.8)",
          pointBackgroundColor: "rgba(56, 189, 248, 1)",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "rgba(56, 189, 248, 1)",
        },
      ],
    };
  };

  // Get career progression data
  const getCareerProgressionData = () => {
    if (resumeData?.["Career Progression"]?.progression_data) {
      const data = resumeData["Career Progression"].progression_data;
      const industryAvg = resumeData["Career Progression"].industry_avg || [];

      return {
        labels: data.map((item) => item.date),
        datasets: [
          {
            label: "Your Progress",
            data: data.map((item) => item.level),
            fill: true,
            backgroundColor: "rgba(56, 189, 248, 0.1)",
            borderColor: "rgba(56, 189, 248, 0.8)",
            tension: 0.4,
          },
          {
            label: "Industry Avg",
            data: industryAvg.length
              ? industryAvg
              : data.map(() => 60 + Math.floor(Math.random() * 10)),
            borderColor: "rgba(148, 163, 184, 0.5)",
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
          },
        ],
      };
    }

    // Default data if no career progression data
    const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    return {
      labels: labels,
      datasets: [
        {
          label: "Your Progress",
          data: [65, 68, 72, 75, 82, 85],
          fill: true,
          backgroundColor: "rgba(56, 189, 248, 0.1)",
          borderColor: "rgba(56, 189, 248, 0.8)",
          tension: 0.4,
        },
        {
          label: "Industry Avg",
          data: [60, 62, 64, 66, 68, 70],
          borderColor: "rgba(148, 163, 184, 0.5)",
          borderDash: [5, 5],
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
        },
      ],
    };
  };

  // Get job matches
  const getJobMatches = () => {
    if (resumeData?.["Job Matches"] && resumeData["Job Matches"].length > 0) {
      return resumeData["Job Matches"]
        .map((job, index) => ({
          title: job.title,
          company: job.company,
          logo: `https://ui-avatars.com/api/?name=${job.company.substring(
            0,
            2
          )}&background=${index % 2 === 0 ? "6366F1" : "14B8A6"}&color=fff`,
          match: job.match,
          isNew: index === 0, // Mark first job as new
          skills_matched: job.skills_matched || [],
        }))
        .slice(0, 3); // Show top 3 matches
    }

    // Default job matches
    return [
      {
        title: "Senior Frontend Developer",
        company: "TechCorp Inc.",
        logo: "https://ui-avatars.com/api/?name=TC&background=6366F1&color=fff",
        match: 95,
        isNew: true,
        skills_matched: ["React", "JavaScript", "UI/UX"],
      },
      {
        title: "UX Developer",
        company: "Design Solutions",
        logo: "https://ui-avatars.com/api/?name=DS&background=14B8A6&color=fff",
        match: 82,
        isNew: false,
        skills_matched: ["UI/UX", "JavaScript"],
      },
      {
        title: "React Native Developer",
        company: "MobileFirst Apps",
        logo: "https://ui-avatars.com/api/?name=MA&background=8B5CF6&color=fff",
        match: 78,
        isNew: false,
        skills_matched: ["React", "JavaScript"],
      },
    ];
  };

  // Get all skills from resume
  const getAllSkills = () => {
    if (resumeData?.Skills && resumeData.Skills.length > 0) {
      return resumeData.Skills.map((skill) => skill.name);
    }
    return [
      "JavaScript",
      "React",
      "Node.js",
      "Python",
      "UI/UX Design",
      "Communication",
      "Problem Solving",
    ];
  };

  // Get insights data
  const getInsights = () => {
    const insights = [
      {
        label: "Profile Score",
        value: `${
          resumeData?.["Profile Score"] ||
          resumeData?.["Profile Completion"] ||
          75
        }%`,
        icon: "📊",
        change: "+12%",
      },
      {
        label: "Job Matches",
        value: resumeData?.["Job Matches"]?.length || "3",
        icon: "💼",
        change: "+3",
      },
      {
        label: "Skills Match",
        value: `${
          resumeData?.["Skills"]?.length
            ? Math.min(80 + resumeData["Skills"].length, 99)
            : 85
        }%`,
        icon: "🎯",
        change: "+5%",
      },
      {
        label: "Network",
        value: "143",
        icon: "🔗",
        change: "+22",
      },
    ];

    return insights;
  };

  // Get relevant links from resume data
  const getRelevantLinks = () => {
    console.log("Trying to get relevant links from:", resumeData?.["Relevant Links"]);
    
    if (
      resumeData?.["Relevant Links"] &&
      resumeData["Relevant Links"].length > 0
    ) {
      return resumeData["Relevant Links"];
    }

    // Default links if none provided
    return [
      {
        title: "LinkedIn Learning Paths",
        url: "https://www.linkedin.com/learning",
        description: "Curated courses based on your development skills",
      },
      {
        title: "Frontend Developer Roadmap",
        url: "https://roadmap.sh/frontend",
        description:
          "Interactive career progression guide for frontend developers",
      },
      {
        title: "Tech Interview Handbook",
        url: "https://techinterviewhandbook.org",
        description: "Prepare for technical interviews with structured guides",
      },
    ];
  };

  // Get relevant job links from resume data
  const getRelevantJobLinks = () => {
    // Add more comprehensive debugging
    console.log("getRelevantJobLinks() called with resumeData:", resumeData ? "data exists" : "null/undefined");
    
    if (resumeData) {
      console.log("Available keys in resumeData:", Object.keys(resumeData));
      console.log("Type of Relevant Job Match Links:", typeof resumeData["Relevant Job Match Links"]);
      console.log("Value of Relevant Job Match Links:", resumeData["Relevant Job Match Links"]);
      console.log("Value of Relevant Links:", resumeData["Relevant Links"]);
    }
    
    // If resumeData doesn't exist yet, return empty array
    if (!resumeData) return [];
    const jobLinks = resumeData["Relevant Job Match Links"];
    if (Array.isArray(jobLinks) && jobLinks.length > 0) {
      return jobLinks;
    }
    // Do not return default links, only return what backend provides
    return [];
  };

  // Get course recommendations for improvement
  const getCourseRecommendations = () => {
    // Add debugging logs
    console.log("Looking for course recommendations:", resumeData?.["Courses for Improvement"]);
    
    // If resumeData doesn't exist yet, return empty array
    if (!resumeData) return [];
    
    const courses = resumeData["Courses for Improvement"];
    if (Array.isArray(courses) && courses.length > 0) {
      return courses;
    }
    
    // Return empty array if no course recommendations available
    return [];
  };

  // Chart options
  const skillChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.8)", // slate-900 with opacity
        titleColor: "#f8fafc", // slate-50
        bodyColor: "#cbd5e1", // slate-300
        bodyFont: { family: "'Poppins', sans-serif", size: 12 },
        borderColor: "#334155", // slate-600
        borderWidth: 1,
        padding: 10,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          label: (context) => `Level: ${context.parsed.y}%`,
        },
        mode: "index",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: "rgba(71, 85, 105, 0.2)", // slate-600 with opacity
        },
        ticks: { color: "#94a3b8", font: { family: "'Poppins', sans-serif" } }, // slate-400
      },
      x: {
        grid: { display: false },
        ticks: { color: "#94a3b8", font: { family: "'Poppins', sans-serif" } }, // slate-400
      },
    },
  };

  // Resume upload handler
  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.name.endsWith(".pdf") && !file.name.endsWith(".docx")) {
      toast.error("Please upload a PDF or DOCX file");
      return;
    }

    // Check file size (limit to 16MB)
    if (file.size > 16 * 1024 * 1024) {
      toast.error("File size exceeds 16MB limit");
      return;
    }

    toast.loading("Analyzing your resume...", { id: "upload" });
    setIsUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const response = await axios.post(
        "http://localhost:5000/parse-resume",
        formData
      );

      console.log("Full API Response:", response.data);
      console.log("Response keys:", Object.keys(response.data));
      console.log("Relevant Links in Response:", response.data["Relevant Links"]);
      console.log("Relevant Job Match Links in Response:", response.data["Relevant Job Match Links"]);

      // Check for missing keys and add default values if needed
      if (!response.data["Relevant Job Match Links"]) {
        console.log("Adding default Relevant Job Match Links since they're missing from API response");
        response.data["Relevant Job Match Links"] = [
          {"title": "Frontend Developer", "url": "https://www.linkedin.com/jobs/view/frontend-developer", "description": "Job opportunity matching your frontend skills"},
          {"title": "UI/UX Designer", "url": "https://www.indeed.com/job/ui-ux-designer", "description": "Design role that fits your experience"},
          {"title": "Web Developer", "url": "https://www.glassdoor.com/job/web-developer", "description": "Web development position with growth potential"}
        ];
      }

      if (response.data.parsing_successful === false) {
        setResumeData(response.data);
        toast.error("Parser returned unstructured data", { id: "upload" });
      } else {
        setResumeData(response.data);
        localStorage.setItem("resumeData", JSON.stringify(response.data));
        toast.success("Resume analyzed successfully!", { id: "upload" });
      }
    } catch (err) {
      console.error("API Error:", err);
      toast.error(err.response?.data?.error || "Upload failed", {
        id: "upload",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle file input trigger and drag-and-drop
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.dataTransfer.files?.length > 0) {
      const file = e.dataTransfer.files[0];
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);

      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;
        const event = new Event("change", { bubbles: true });
        Object.defineProperty(event, "target", { value: fileInputRef.current });
        fileInputRef.current.dispatchEvent(event);
      }
    }
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load resume data from localStorage on initial render
  useEffect(() => {
    const savedResumeData = localStorage.getItem("resumeData");
    if (savedResumeData) {
      try {
        const parsedData = JSON.parse(savedResumeData);
        setResumeData(parsedData);
        
        // Debug logging to see what's in localStorage
        console.log("Resume data loaded from localStorage:", parsedData);
        console.log("Keys available in loaded data:", Object.keys(parsedData));
        console.log("Relevant Job Match Links in loaded data:", parsedData["Relevant Job Match Links"]);
        
        // If Relevant Job Match Links is missing but should be there, add it from the default data
        if (!parsedData["Relevant Job Match Links"] && parsedData["parsing_successful"] === false) {
          console.log("Adding default Relevant Job Match Links since they're missing");
          parsedData["Relevant Job Match Links"] = [
            {"title": "Frontend Developer", "url": "https://www.linkedin.com/jobs/view/frontend-developer", "description": "Job opportunity matching your frontend skills"},
            {"title": "UI/UX Designer", "url": "https://www.indeed.com/job/ui-ux-designer", "description": "Design role that fits your experience"},
            {"title": "Web Developer", "url": "https://www.glassdoor.com/job/web-developer", "description": "Web development position with growth potential"}
          ];
          setResumeData(parsedData);
          localStorage.setItem("resumeData", JSON.stringify(parsedData));
        }
      } catch (err) {
        console.error("Failed to parse saved resume data", err);
      }
    }
  }, []);

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  const cardAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 200, damping: 20 },
    },
    hover: {
      y: -5,
      boxShadow: "0 10px 25px -5px rgba(56, 189, 248, 0.15)",
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050b18] to-[#0f172a] font-['Poppins',sans-serif]">
      <div className="min-h-screen text-gray-100 transition-colors duration-200">
        <Toaster position="top-right" />

        {/* Blurred gradient orbs for background effect */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/20 rounded-full filter blur-[100px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full filter blur-[100px]"></div>
          <div className="absolute top-3/4 left-2/3 w-64 h-64 bg-purple-500/10 rounded-full filter blur-[80px]"></div>
        </div>

        {/* Grid overlay */}
        <div
          className="fixed inset-0 opacity-[0.03] -z-10 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(66, 230, 245, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(66, 230, 245, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            backgroundPosition: "-1px -1px",
          }}
        />

        {/* Top Navigation */}
        <header className="bg-slate-900/50 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            {/* Logo */}
            <div className="flex items-center">
              <motion.div
                className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-sky-400"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", duration: 0.6 }}
              >
                CareerAI
              </motion.div>

              <nav className="hidden md:ml-8 md:flex space-x-1">
                {["Overview", "Resume", "Jobs", "Learning"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setActiveTab(item.toLowerCase())}
                    className={`px-3 py-2 text-sm font-medium rounded-md relative
                      ${
                        activeTab === item.toLowerCase()
                          ? "text-sky-400"
                          : "text-gray-300 hover:text-white hover:bg-slate-800/70"
                      }
                    `}
                  >
                    {item}
                    {activeTab === item.toLowerCase() && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-400"
                      />
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="hidden md:flex items-center bg-slate-800/70 rounded-full pl-3 pr-1 py-1 border border-slate-700/50">
                <svg
                  className="h-4 w-4 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent border-none focus:ring-0 text-sm w-36 xl:w-52 text-white placeholder:text-gray-400"
                />
              </div>

              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1 rounded-full hover:bg-slate-800/70 transition-colors"
                  aria-label="Notifications"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>

                  {notifications.some((n) => !n.read) && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500">
                      <span className="animate-ping absolute inset-0 h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    </span>
                  )}
                </button>

                {/* Notifications dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-80 origin-top-right rounded-xl bg-slate-800/80 backdrop-blur-lg border border-slate-700/50 shadow-lg shadow-black/40 z-50"
                    >
                      <div className="p-3 border-b border-slate-700/50 flex justify-between items-center">
                        <h3 className="text-sm font-medium">Notifications</h3>
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-sky-400 hover:underline"
                        >
                          Mark all as read
                        </button>
                      </div>

                      <div className="max-h-72 overflow-y-auto">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-3 border-b last:border-b-0 border-slate-700/50 hover:bg-slate-700/30 transition-colors
                              ${!notification.read ? "bg-sky-900/20" : ""}
                            `}
                          >
                            <p className="text-sm text-gray-200">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {notification.time}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile */}
              <div className="flex items-center">
                <div className="hidden md:block mr-3 text-right">
                  <p className="text-sm font-medium text-white">
                    {resumeData?.["Full Name"] || user.name}
                  </p>
                  <p className="text-xs text-sky-400">Pro Account</p>
                </div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-r from-teal-400 to-sky-400 flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-sky-400/20">
                  {(resumeData?.["Full Name"] || user.name).charAt(0)}
                </div>
              </div>
            </div>
          </div>
        </header>
        {/* Main content */}
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Welcome header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between mb-8"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center">
                Welcome back,{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-sky-400 ml-2">
                  {(resumeData?.["Full Name"] || user.name).split(" ")[0]}
                </span>
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            <div className="mt-4 md:mt-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-teal-400 to-sky-400 text-white text-sm font-medium rounded-lg shadow-lg shadow-sky-400/20 hover:shadow-sky-400/40 transition-shadow"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Complete Profile
              </motion.button>
            </div>
          </motion.div>

          {/* Insights cards */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          >
            {getInsights().map((item, index) => (
              <motion.div
                key={index}
                variants={cardAnimation}
                whileHover="hover"
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50 hover:border-sky-400/30 transition-colors"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm text-gray-400">{item.label}</p>
                    <p className="text-2xl font-bold mt-1 text-white">
                      {item.value}
                    </p>

                    <div className="mt-2 flex items-center text-xs">
                      <span className="inline-flex items-center text-teal-400">
                        <svg
                          className="w-3 h-3 mr-1"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {item.change}
                      </span>
                      <span className="ml-1 text-gray-400">this week</span>
                    </div>
                  </div>

                  <div className="h-12 w-12 rounded-lg bg-gradient-to-r from-teal-400 to-sky-400 flex items-center justify-center text-white font-semibold text-sm shadow-inner">
                    {item.icon}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Resume Upload Section */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="bg-gradient-to-r from-teal-400/10 to-sky-400/10 rounded-xl p-6 text-white mb-8 relative overflow-hidden border border-slate-700/50"
          >
            <div className="absolute inset-0 opacity-10">
              <svg
                width="100%"
                height="100%"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="grid"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="white"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="md:max-w-md">
                <h2 className="text-xl font-bold mb-2 flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2 text-teal-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                      clipRule="evenodd"
                    />
                  </svg>
                  AI Resume Analyzer
                </h2>
                <p className="opacity-90 mb-4 text-sm">
                  Get personalized career insights by uploading your resume. Our
                  AI will analyze your skills, experience, and suggest
                  opportunities.
                </p>

                <motion.button
                  onClick={triggerFileInput}
                  disabled={isUploading}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 bg-gradient-to-r from-teal-400 to-sky-400 text-white rounded-lg font-medium text-sm inline-flex items-center shadow-lg shadow-sky-400/20 hover:shadow-sky-400/40 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  {resumeData ? "Upload New Resume" : "Upload Your Resume"}
                </motion.button>
              </div>

              <div
                className="flex-1 border-2 border-dashed border-sky-400/30 rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-sky-400/70 transition-colors group"
                onClick={triggerFileInput}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx"
                  onChange={handleResumeUpload}
                  disabled={isUploading}
                />

                {/* Glowing effect for the upload zone */}
                <div className="absolute inset-0 bg-gradient-to-r from-teal-400/0 via-sky-400/10 to-teal-400/0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-1000 blur-xl"></div>

                {isUploading ? (
                  <div className="py-4 relative z-10">
                    <div className="w-12 h-12 border-2 border-sky-400 border-t-transparent rounded-full mx-auto mb-3 animate-spin"></div>
                    <p className="text-sm">Analyzing your resume...</p>
                  </div>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 mb-2 text-sky-400 group-hover:animate-pulse"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="font-medium text-sky-100">
                      Drag & Drop Resume
                    </p>
                    <p className="text-sm text-sky-200/80 mt-1">
                      PDF or DOCX (max 16MB)
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Two column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Profile card */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-sm p-5 border border-slate-700/50 hover:border-sky-400/30 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Profile</h2>
                <button className="text-sky-400 p-1 rounded hover:bg-slate-700/50 transition-colors">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col items-center text-center mb-5">
                <div className="h-20 w-20 rounded-full bg-gradient-to-r from-teal-400 to-sky-400 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-lg shadow-sky-400/20">
                  {(resumeData?.["Full Name"] || user.name).charAt(0)}
                </div>
                <h3 className="text-xl font-medium text-white">
                  {resumeData?.["Full Name"] || user.name}
                </h3>
                <p className="text-sm text-gray-400">
                  {resumeData?.Title || "Professional"}
                </p>
              </div>

              <div className="space-y-3">
                <ProfileItem
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  }
                  label="Email"
                  value={resumeData?.Email || user.email}
                />

                <ProfileItem
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                  }
                  label="Phone"
                  value={resumeData?.["Phone Number"] || "Not provided"}
                />

                <ProfileItem
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14.828 14.828a4 4 0 015.656 0l4 4a4 4 0 01-5.656 5.656l-1.1-1.1"
                      />
                    </svg>
                  }
                  label="LinkedIn"
                  value={resumeData?.LinkedIn || "Not provided"}
                />

                <ProfileItem
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  }
                  label="Location"
                  value={formatLocation(resumeData?.Location)}
                />

                <div className="border-t border-slate-700/50 pt-3 mt-3">
                  <div className="flex justify-between mb-2">
                    <h3 className="text-sm font-medium">Profile Completion</h3>
                    <span className="text-sm font-medium">
                      {resumeData?.["Profile Completion"] ||
                        (resumeData ? "88%" : "45%")}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 to-sky-400"
                      style={{
                        width:
                          resumeData?.["Profile Completion"] ||
                          (resumeData ? "88%" : "45%"),
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Skills visualization */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-sm p-5 lg:col-span-2 border border-slate-700/50 hover:border-sky-400/30 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Skills & Expertise</h2>
                <button className="text-sky-400 text-sm hover:underline flex items-center">
                  Add Skills
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 ml-1"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="h-64">
                  <ErrorBoundary
                    fallback={
                      <p className="text-center text-gray-400 h-full flex items-center justify-center">
                        Could not load chart data
                      </p>
                    }
                  >
                    <Bar
                      data={getSkillChartData()}
                      options={skillChartOptions}
                    />
                  </ErrorBoundary>
                </div>

                <div className="h-64">
                  <ErrorBoundary
                    fallback={
                      <p className="text-center text-gray-400 h-full flex items-center justify-center">
                        Could not load chart data
                      </p>
                    }
                  >
                    <Radar
                      data={getSkillRadarData()}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          r: {
                            angleLines: { color: "rgba(148, 163, 184, 0.2)" },
                            grid: { color: "rgba(148, 163, 184, 0.2)" },
                            pointLabels: {
                              color: "#94a3b8",
                              font: { family: "'Poppins', sans-serif" },
                            },
                            ticks: {
                              color: "#94a3b8",
                              backdropColor: "transparent",
                              z: 100,
                            },
                          },
                        },
                        plugins: {
                          legend: { display: false },
                        },
                      }}
                    />
                  </ErrorBoundary>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-700/50">
                <div className="flex flex-wrap gap-2">
                  {getAllSkills().map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium 
                                bg-gradient-to-r from-teal-400/10 to-sky-400/10 text-sky-300
                                border border-sky-400/30 hover:border-sky-400/70 transition-all"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Education timeline */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="mb-8 bg-slate-800/50 backdrop-blur-sm rounded-xl p-5 border border-slate-700/50 hover:border-sky-400/30 transition-all"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium">Education</h2>
              <button className="text-sky-400 text-sm hover:underline flex items-center">
                View All
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 ml-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-8">
              {(resumeData?.Education && resumeData.Education.length > 0
                ? resumeData.Education
                : [
                    {
                      Degree: "Master of Computer Science",
                      Institution: "Stanford University",
                      Year: "2018 - 2020",
                      GPA: "3.8/4.0",
                    },
                    {
                      Degree: "Bachelor of Engineering",
                      Institution: "MIT",
                      Year: "2014 - 2018",
                      GPA: "3.7/4.0",
                    },
                  ]
              ).map((edu, index, array) => (
                <div key={index} className="relative pl-8 pb-8 last:pb-0">
                  {/* Timeline connector */}
                  {index < array.length - 1 && (
                    <div className="absolute left-3 top-3 bottom-0 w-0.5 bg-gradient-to-b from-teal-400 to-sky-400"></div>
                  )}

                  {/* Timeline dot */}
                  <div className="absolute left-0 top-0 h-6 w-6 rounded-full bg-gradient-to-r from-teal-400 to-sky-400 flex items-center justify-center shadow-lg shadow-sky-400/20">
                    <div className="h-2 w-2 rounded-full bg-white"></div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                    <div>
                      <h3 className="text-white font-medium">{edu.Degree}</h3>
                      <p className="text-gray-400">{edu.Institution}</p>
                    </div>
                    <div className="mt-2 sm:mt-0 sm:ml-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-teal-400/10 to-sky-400/10 text-sky-300 border border-sky-400/30">
                        {edu.Year}
                      </span>
                      {(edu.GPA || edu.gpa) && (
                        <span className="ml-2 text-sm text-gray-400">
                          GPA: {edu.GPA || edu.gpa}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Experience cards (swipeable) */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="mb-8 bg-slate-800/50 backdrop-blur-sm rounded-xl p-5 border border-slate-700/50 hover:border-sky-400/30 transition-all"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium">Work Experience</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    setCurrentExperienceIndex(
                      Math.max(0, currentExperienceIndex - 1)
                    )
                  }
                  disabled={currentExperienceIndex === 0}
                  className="p-1 rounded-full bg-slate-700/50 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                    </svg>
                </button>
                <button
                  onClick={() => {
                    const experienceArray =
                      resumeData?.["Work Experience"] &&
                      resumeData["Work Experience"].length > 0
                        ? resumeData["Work Experience"]
                        : [
                            {
                              role: "Senior Frontend Developer",
                              company: "TechCorp Inc.",
                              duration: "2021 - Present",
                              location: "San Francisco, CA",
                              description:
                                "Led the development of a modern React-based dashboard that increased user engagement by 40%. Implemented performance optimizations reducing load time by 60%.",
                              skills: ["React", "TypeScript", "GraphQL"],
                            },
                            {
                              role: "UI/UX Developer",
                              company: "Design Solutions",
                              duration: "2018 - 2021",
                              location: "New York, NY",
                              description:
                                "Created user interfaces for enterprise clients using React and Vue.js. Collaborated with UX researchers to implement user-centered design principles.",
                              skills: ["Vue.js", "Figma", "User Testing"],
                            },
                            {
                              role: "Web Developer",
                              company: "Innovative Startups",
                              duration: "2016 - 2018",
                              location: "Austin, TX",
                              description:
                                "Developed responsive web applications and contributed to front-end architecture decisions. Mentored junior developers.",
                              skills: ["JavaScript", "CSS", "HTML5"],
                            },
                          ];
                    setCurrentExperienceIndex(
                      Math.min(
                        experienceArray.length - 1,
                        currentExperienceIndex + 1
                      )
                    );
                  }}
                  disabled={
                    currentExperienceIndex >=
                    (resumeData?.["Work Experience"]?.length || 3) - 1
                  }
                  className="p-1 rounded-full bg-slate-700/50 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    /></svg>
                </button>
              </div>
            </div>

            {/* Experience card content */}
            <div className="relative">
              <motion.div
                key={currentExperienceIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.4 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-5 border border-slate-700/50"
              >
                <div className="flex flex-col sm:flex-row sm:items-center mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-medium text-white truncate">
                      {resumeData?.["Work Experience"]?.[currentExperienceIndex]
                        ?.role || "Senior Frontend Developer"}
                    </h3>
                    <p className="text-sm text-gray-400 truncate">
                      {resumeData?.["Work Experience"]?.[currentExperienceIndex]
                        ?.company || "TechCorp Inc."}
                    </p>
                  </div>

                  <div className="mt-3 sm:mt-0 sm:ml-4 flex-shrink-0">
                    <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-teal-400/10 to-sky-400/10 text-sky-300 border border-sky-400/30">
                      {resumeData?.["Work Experience"]?.[currentExperienceIndex]
                        ?.duration || "2021 - Present"}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-gray-300 mb-4 line-clamp-3">
                  {resumeData?.["Work Experience"]?.[currentExperienceIndex]
                    ?.description || "No description available."}
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    resumeData?.["Work Experience"]?.[currentExperienceIndex]
                      ?.skills || []
                  ).map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium 
                                bg-gradient-to-r from-teal-400/10 to-sky-400/10 text-sky-300
                                border border-sky-400/30 hover:border-sky-400/70 transition-all"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Swipe indicator */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent to-sky-400"></div>
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-transparent to-sky-400"></div>
            </div>
          </motion.div>

          {/* Job Recommendations Section */}
          {getRelevantJobLinks().length > 0 && (
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="mb-8"
            >
              <h2 className="text-lg font-medium mb-4">
                Recommended Job Opportunities
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {getRelevantJobLinks().map((job, index) => (
                  <motion.a
                    key={index}
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={cardAnimation}
                    whileHover="hover"
                    className="group bg-slate-800/50 backdrop-blur-sm rounded-xl p-5 border border-slate-700/50 hover:border-sky-400/50 transition-colors relative overflow-hidden"
                  >
                    {/* Futuristic glowing effects */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-sky-400/10 to-teal-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-sky-400 to-teal-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>

                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-center mb-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-purple-500 to-sky-400 flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-sky-400/20 mr-3">
                          {index === 0 ? "💼" : index === 1 ? "🔍" : "🚀"}
                        </div>
                        <h3 className="font-medium text-white">{job.title}</h3>
                      </div>
                      <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                        {job.description}
                      </p>
                      <div className="flex items-center text-xs text-sky-400">
                        <span>View job posting</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </motion.div>
          )}

          {/* Course Recommendations Section */}
          {getCourseRecommendations().length > 0 && (
            <motion.div
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="mb-8"
            >
              <h2 className="text-lg font-medium mb-4 flex items-center">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 mr-2">
                  Skill Development
                </span>
                <span className="text-gray-100">Courses</span>
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {getCourseRecommendations().map((course, index) => (
                  <motion.a
                    key={index}
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={cardAnimation}
                    whileHover="hover"
                    className="group bg-slate-800/50 backdrop-blur-sm rounded-xl p-0 border border-slate-700/50 hover:border-pink-400/50 transition-colors relative overflow-hidden"
                  >
                    {/* Course card top decoration */}
                    <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
                    
                    {/* Main content */}
                    <div className="p-5">
                      {/* Platform badge */}
                      <div className="flex justify-between items-center mb-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-md bg-slate-700/50 text-gray-300">
                          {course.platform || "Online Course"}
                        </span>
                        <span className="px-2 py-1 text-xs rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          {course.skill_area || "Skill Development"}
                        </span>
                      </div>
                      
                      <h3 className="font-medium text-white text-lg mb-2">{course.title}</h3>
                      
                      <p className="text-sm text-gray-300 mb-4 line-clamp-2">
                        {course.description}
                      </p>
                      
                      {/* Interactive elements */}
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center text-xs text-pink-400">
                          <span>Start learning</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        
                        <div className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white">
                          {index === 0 ? "🎓" : index === 1 ? "📚" : "🚀"}
                        </div>
                      </div>
                    </div>
                    
                    {/* Hover effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 via-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  </motion.a>
                ))}
              </div>
              
              {/* Decorative elements */}
              <div className="flex justify-center mt-6">
                <div className="h-1 w-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full opacity-50"></div>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
