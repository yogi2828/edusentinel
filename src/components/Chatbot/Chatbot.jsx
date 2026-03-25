import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';
import './Chatbot.css';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I am SentinelBot. I am now equipped to answer over 25+ detailed questions regarding your analytics, workflows, leaves, and system statuses. Ask away!", isBot: true }
  ]);
  const [inputValue, setInputValue] = useState('');
  
  const { currentUser } = useAuth();
  const { db, getStudentAttendanceStats, getActiveDefaultersList, getPendingRequests, getStudentRequests, getTeacherSubjects, getStudents } = useDatabase();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => scrollToBottom(), [messages, isOpen]);

  const handleSend = (text = inputValue) => {
    if (!text.trim()) return;

    setMessages(prev => [...prev, { text, isBot: false }]);
    setInputValue('');

    setTimeout(() => {
      const q = text.toLowerCase();
      let response = "I'm sorry, I don't quite understand. You can ask me over 25+ things, such as 'total students', 'my attendance', 'medical leave', 'password reset', 'my roll number', 'active departments', etc.";
      
      const stats = currentUser?.role === 'student' ? getStudentAttendanceStats(currentUser.uid) : null;
      const threshold = db.settings?.minimumAttendance || 75;

      // --- Massive 25+ Intent Logic Engine ---
      
      // 1. Greetings
      if (q.includes('hi') || q.includes('hello') || q.includes('hey')) response = `Hello ${currentUser?.name}! How can SentinelBot assist you?`;
      // 2. Attendance %
      else if (q.includes('attendance') || q.includes('percent')) response = currentUser?.role === 'student' ? `Your total attendance is currently at ${stats.percentage}%. You have attended ${stats.present} out of ${stats.total} tracked classes.` : "You can securely mark attendance by selecting 'Mark Attendance' in the sidebar.";
      // 3. Defaulter Status
      else if (q.match(/\b(defaulter|status|falling|shortage|risk)\b/)) {
        if (currentUser?.role === 'student') response = stats.isDefaulter ? `⚠️ WARNING! You are currently a defaulter. Your percentage is strictly below the ${threshold}% limit!` : "You are in the Safe Zone! You are not classified as a defaulter.";
        else response = `You currently have ${getActiveDefaultersList(currentUser?.role === 'teacher' ? currentUser.uid : null).length} mapped students failing below the attendance threshold.`;
      }
      // 4. Threshold Rule
      else if (q.includes('rule') || q.includes('threshold') || q.includes('needed') || q.includes('minimum')) response = `The universal strict environment threshold is configured by the Admin to ${threshold}%.`;
      // 5. Analytics/Reports
      else if (q.includes('report') || q.includes('analytics') || q.includes('graph')) response = currentUser?.role === 'student' ? "You can view an intricate graph breakdown of your history under the 'My Attendance' module." : "Full spectrum visualization is actively rendered securely on the Admin 'Analytics' and your relative Dashboard modules.";
      // 6. Requesting Leaves
      else if (q.includes('leave') || q.includes('request') || q.includes('medical') || q.includes('sick')) response = currentUser?.role === 'student' ? "To submit a leave framework or medical proof, route to 'Submit Request', outline your exact dates, and submit for teacher approval." : `You actively contain ${getPendingRequests().length} unsorted leave requests waiting inside your portal dashboard.`;
      // 7. Contact Info
      else if (q.includes('contact') || q.includes('reach') || q.includes('help')) response = "To issue direct communications to your specific faculty or admin, reference the universal directory tied to your department.";
      // 8. Total Enrolled Students
      else if (q.includes('how many students') || q.includes('total students')) response = `There are currently ${getStudents().length} active students enrolled centrally within the EduSentinel ERP database.`;
      // 9. Total Departments
      else if (q.includes('how many departments') || q.includes('active departments')) response = `EduSentinel is currently tracking ${db.departments?.length || 0} active cross-disciplinary departments.`;
      // 10. Total Faculty
      else if (q.includes('how many teachers') || q.includes('total faculty') || q.includes('how many professors')) response = `There are actively ${db.users.filter(u => u.role === 'teacher').length} faculty members registered in the system.`;
      // 11. System Administrator
      else if (q.includes('who is the admin') || q.includes('system admin') || q.includes('administrator')) response = `The current primary administrator on file is ${db.users.find(u=>u.role==='admin')?.name || 'System Admin'} (${db.users.find(u=>u.role==='admin')?.email}).`;
      // 12. Current Semester
      else if (q.includes('semester') || q.includes('term')) response = `The ERP is currently configured for the ${db.settings?.currentSemester || 'Fall'} semester.`;
      // 13. MFA Enforcement
      else if (q.includes('mfa') || q.includes('2fa') || q.includes('two factor') || q.includes('multi factor')) response = `Multi-Factor Authentication (MFA) is actively ${db.settings?.mfaEnabled ? 'ENFORCED' : 'DISABLED'} by the central system configurations.`;
      // 14. Subject Counts
      else if (q.includes('how many subjects')) {
        if (currentUser?.role === 'teacher') response = `You actively teach and manage ${getTeacherSubjects(currentUser.uid).length} registered subjects.`;
        else if (currentUser?.role === 'student') response = `You are actively enrolled across ${db.subjects.filter(s=>s.enrolledUids.includes(currentUser.uid)).length} registered curricular subjects.`;
        else response = `There are ${db.subjects.length} holistic subjects programmed on the server.`;
      }
      // 15. Subject Names
      else if (q.includes('what are my subjects') || q.includes('subject names')) {
        if (currentUser?.role === 'teacher') response = `Your assigned subjects are: ${getTeacherSubjects(currentUser.uid).map(s=>s.name).join(', ') || 'None found'}.`;
        else if (currentUser?.role === 'student') response = `You are registered for: ${db.subjects.filter(s=>s.enrolledUids.includes(currentUser.uid)).map(s=>s.name).join(', ') || 'None found'}.`;
      }
      // 16. Password Reset
      else if (q.includes('password') || q.includes('reset') || q.includes('forgot')) response = "If you have lost access, you must contact your central administrator directly, as faculty and students cannot arbitrarily reset system passwords due to MFA policies.";
      // 17. Registered Email
      else if (q.includes('my email') || q.includes('registered email')) response = `The email bound securely to your session is: ${currentUser?.email}`;
      // 18. Roll Number
      else if (q.includes('roll number') || q.includes('my roll')) response = currentUser?.role === 'student' ? `Your recognized Roll Number is ${currentUser?.roll}` : "Only Student identities harbor official analytical Roll Numbers.";
      // 19. My Department
      else if (q.includes('my department') || q.includes('which department')) response = `You belong inherently to the ${currentUser?.department || 'Unknown'} department.`;
      // 20. Total Tracked Classes
      else if (q.includes('total classes') || q.includes('how many classes')) response = currentUser?.role === 'student' ? `We have successfully evaluated ${stats.total} total historic class lectures upon your profile.` : `The system has logged ${db.attendanceList.length} distinct attendance sheets permanently.`;
      // 21. Check Leave Approval
      else if (q.includes('leave status') || q.includes('my requests')) {
        if (currentUser?.role === 'student') {
          const myReqs = getStudentRequests(currentUser.uid);
          const pending = myReqs.filter(r=>r.status==='pending').length;
          const appv = myReqs.filter(r=>r.status==='approved').length;
          response = `You have ${appv} approved leaves and ${pending} currently pending reviews.`;
        } else {
          response = `There are ${getPendingRequests().length} total leaves demanding your explicit validation.`;
        }
      }
      // 22. Exam Consequences
      else if (q.includes('consequence') || q.includes('penalty') || q.includes('exam')) response = "Dropping below the designated attendance threshold unconditionally revokes future exam eligibilities unless explicit medical validation appeals are passed.";
      // 23. Explaining Exporting
      else if (q.includes('export') || q.includes('pdf') || q.includes('excel')) response = "Defaulter reports and contextual analytics can be cleanly exported via PDF endpoints attached natively in your 'Defaulters Intelligence' dashboard view.";
      // 24. Change Subjects Context
      else if (q.includes('change subjects') || q.includes('drop subject')) response = "Students cannot voluntarily shift registered subjects. Please petition your respective Teacher or Faculty Member to reallocate you organically via their 'My Subjects' panel.";
      // 25. Who developed this
      else if (q.includes('developed') || q.includes('creator') || q.includes('made you') || q.includes('who built')) response = "I was developed utilizing React and Firebase Serverless constraints by Antigravity under the Google DeepMind initiative, specifically architected to be an enterprise-grade ERP system.";
      
      setMessages(prev => [...prev, { text: response, isBot: true }]);
    }, 500);
  };

  const QUICK_REPLIES = currentUser?.role === 'student' 
    ? ["What is my attendance?", "Am I a defaulter?", `How many classes for ${db.settings?.minimumAttendance || 75}%?`, "How many subjects am I in?", "Check leave status", "Show my report"]
    : ["Generate defaulter count", "Check pending requests", "Total students in system?", "What are my subjects?", "How many teachers?"];

  return (
    <>
      {!isOpen && (
        <button className="chat-fab" onClick={() => setIsOpen(true)}>
          <MessageCircle size={28} />
        </button>
      )}

      {isOpen && (
        <div className="chat-window animate-fade-in">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Bot size={24} />
              <div>
                <h4 style={{ margin: 0, fontWeight: 600 }}>SentinelBot</h4>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>Online • 25+ Answer Models</span>
              </div>
            </div>
            <button className="icon-btn-light" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`msg-bubble-wrapper ${msg.isBot ? 'bot-wrapper' : 'user-wrapper'}`}>
                <div className={`msg-bubble ${msg.isBot ? 'bot-bubble' : 'user-bubble'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-quick-replies">
            {QUICK_REPLIES.map((reply, i) => (
              <button key={i} className="reply-btn" onClick={() => handleSend(reply)}>
                {reply}
              </button>
            ))}
          </div>

          <div className="chat-input-area">
            <input 
              type="text" 
              placeholder="Ask anything (over 25 supported queries)..." 
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="chat-input"
            />
            <button className="send-btn" onClick={() => handleSend()}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
