# LET Review System - Progressive Web Application

A comprehensive offline-capable reviewer system for students preparing for the Licensure Examination for Teachers (LET), with an online management system for teachers to create and manage review content.

## 🎯 Overview

This application provides:
- **Students**: Offline quiz-taking, progress tracking, performance analytics, and gamification
- **Teachers**: Content management system for creating and organizing questions

## ✨ Features

### Student Features

#### 📚 Offline Mode
- Full access to quizzes without internet connection
- Local database storage using IndexedDB
- Data persistence across sessions

#### 🧠 Review & Quiz System
- **Three main categories:**
  - General Education (English, Math, Science, Filipino, Social Studies)
  - Professional Education (Educational Psychology, Teaching Methods, Assessment)
  - Major/Specialization (Subject-specific expertise)

- **Interactive Quiz Engine:**
  - Multiple Choice Questions (MCQs)
  - Randomized questions per attempt
  - Detailed explanations for each answer

#### ⏱️ Exam Simulation Mode
- Timed mock exams (30 minutes)
- Auto-submit when time ends
- Practice mode without time limits

#### 📊 Progress Tracking
- Personal dashboard with statistics
- Performance insights by category
- Quiz history with detailed results
- Strengths and weaknesses analysis

#### 🏆 Gamification
- Badge system for achievements
- Daily streak tracking
- Performance-based rewards

### Teacher Features

#### 🌐 Web-Based Admin Panel
- Accessible via browser
- Separate portal from student interface

#### 📝 Content Management System
- Create and edit questions
- Organize by category and subcategory
- Set difficulty levels (Easy, Medium, Hard)
- Add explanations for correct answers

#### 📊 Monitoring
- Question distribution overview
- Category statistics
- Content management dashboard

## 🚀 Getting Started

### Demo Credentials

**Student Account:**
- Email: student@demo.com
- Password: any password (demo mode)

**Teacher Account:**
- Email: teacher@demo.com
- Password: any password (demo mode)

### Using the Application

1. **Teachers (desktop/web)**: Open the site on a laptop or desktop, log in as teacher, and manage questions using standard categories and subject dropdowns
2. **Students (mobile app only)**: Open the site on a phone or install the PWA, log in as student, then browse categories, take practice or timed quizzes, and track progress
3. **Access rules**:
   - Web browser on desktop → teacher admin only
   - Mobile / installed app → student quizzes only
   - Questions use fixed LET categories and subjects (no free-text subject names)

## 🏗️ Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Routing**: React Router 7
- **Styling**: Tailwind CSS v4
- **State Management**: React Context API
- **Offline Storage**: IndexedDB (via idb library)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: Canvas Confetti

## 📦 Architecture

### Offline-First Design
- All quiz data stored locally in IndexedDB
- Questions persist across sessions
- Progress tracking saved locally
- Works completely offline after initial load

### Data Structure
- **Questions**: Category, subcategory, question text, options, correct answer, explanation
- **Quiz Attempts**: User answers, scores, timestamps, mode (practice/timed)
- **User Progress**: Category statistics, badges, streaks, performance metrics

## 🔄 Future Enhancements (Supabase Integration)

When connected to Supabase, the application will support:

- **Real-time sync** between teachers and students
- **User authentication** with secure login
- **Role-based access control**
- **Cloud backup** of progress data
- **Bulk question upload** via CSV/Excel
- **Student performance monitoring** by teachers
- **Multi-device sync**

## 🎮 Gamification Features

### Badges
- **Category Masters**: Score 90%+ average in a category
- **Week Warrior**: 7-day streak
- **Month Master**: 30-day streak
- **Quiz Enthusiast**: Complete 50 quizzes
- **Quiz Legend**: Complete 100 quizzes

### Progress Tracking
- Overall accuracy percentage
- Category-specific performance
- Daily streak counter
- Total study time
- Best scores per category

## 📱 PWA Capabilities

- **Installable**: Can be installed as a standalone app
- **Offline-ready**: Fully functional without internet
- **Responsive**: Works on desktop, tablet, and mobile
- **Fast**: Local storage for instant loading

## 🎨 Design Philosophy

- **Clean and intuitive interface**
- **Student-focused experience**
- **Teacher-friendly content management**
- **Performance-first approach**
- **Accessibility considered**

## 📝 License

This is a prototype/demo application for educational purposes.

---

Built with ❤️ for aspiring teachers preparing for the LET exam.
