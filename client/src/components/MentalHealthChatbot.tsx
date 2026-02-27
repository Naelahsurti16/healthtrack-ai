import React, { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface MentalHealthChatbotProps {
  currentMood?: string;
  stressLevel?: number;
  meditationMinutes?: number;
}

const MentalHealthChatbot: React.FC<MentalHealthChatbotProps> = ({
  currentMood,
  stressLevel,
  meditationMinutes
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your mental health assistant. I can help you with mood tracking, stress management, meditation guidance, and general wellness tips. How can I help you today?',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return 'Hello! How are you feeling today? I\'m here to help with your mental health and wellness.';
    }

    // Mood-related
    if (lowerMessage.includes('mood') || lowerMessage.includes('feeling') || lowerMessage.includes('emotion')) {
      const moodEmoji: { [key: string]: string } = {
        'very-happy': '😄',
        'happy': '😊',
        'neutral': '😐',
        'sad': '😢',
        'very-sad': '😭',
        'anxious': '😰',
        'stressed': '😓'
      };
      const moodText: { [key: string]: string } = {
        'very-happy': 'very happy',
        'happy': 'happy',
        'neutral': 'neutral',
        'sad': 'sad',
        'very-sad': 'very sad',
        'anxious': 'anxious',
        'stressed': 'stressed'
      };
      const currentMoodText = currentMood ? moodText[currentMood] || currentMood : 'not set';
      const emoji = currentMood ? moodEmoji[currentMood] || '😐' : '😐';
      
      if (lowerMessage.includes('change') || lowerMessage.includes('update')) {
        return `I see your current mood is ${currentMoodText} ${emoji}. You can update it using the mood selector above. Would you like some tips for improving your mood?`;
      }
      return `Your current mood is set to ${currentMoodText} ${emoji}. ${currentMood === 'stressed' || currentMood === 'anxious' || currentMood === 'sad' ? 'I understand you might be going through a tough time. Would you like some stress-relief techniques or meditation guidance?' : 'That\'s great! Keep tracking your mood to understand patterns.'}`;
    }

    // Stress-related
    if (lowerMessage.includes('stress') || lowerMessage.includes('stressed') || lowerMessage.includes('pressure')) {
      const stressText = stressLevel !== undefined ? `Your current stress level is ${stressLevel}/10.` : 'Your stress level hasn\'t been set yet.';
      if (stressLevel && stressLevel >= 7) {
        return `${stressText} That\'s quite high. Here are some quick stress-relief techniques:\n\n1. **Deep Breathing**: Take 5 deep breaths (inhale 4 seconds, hold 4, exhale 4)\n2. **Take a Break**: Step away for 5-10 minutes\n3. **Progressive Muscle Relaxation**: Tense and relax each muscle group\n4. **Meditation**: Try 10-15 minutes of guided meditation\n\nWould you like me to guide you through a breathing exercise?`;
      } else if (stressLevel && stressLevel >= 4) {
        return `${stressText} Moderate stress is normal, but it\'s good to manage it. Try:\n\n- Regular meditation (10-20 minutes daily)\n- Physical exercise\n- Talking to someone you trust\n- Journaling your thoughts\n\nHow can I help you reduce stress today?`;
      }
      return `${stressText} That\'s manageable! Keep practicing stress management techniques like meditation and mindfulness.`;
    }

    // Meditation-related
    if (lowerMessage.includes('meditation') || lowerMessage.includes('meditate') || lowerMessage.includes('mindful')) {
      const meditationText = meditationMinutes ? `You've logged ${meditationMinutes} minutes today.` : 'You haven\'t logged any meditation minutes yet.';
      if (lowerMessage.includes('how') || lowerMessage.includes('start') || lowerMessage.includes('begin')) {
        return `${meditationText} Here's how to start:\n\n1. **Find a quiet space** - Sit comfortably\n2. **Set a timer** - Start with 5-10 minutes\n3. **Focus on breathing** - Notice each inhale and exhale\n4. **Let thoughts pass** - Don't judge, just observe\n5. **Be patient** - It takes practice!\n\nTry starting with 5 minutes daily and gradually increase. Would you like a guided meditation script?`;
      }
      return `${meditationText} Meditation is great for mental health! Regular practice can reduce stress, improve mood, and increase focus. Try to meditate daily, even if just for 5 minutes.`;
    }

    // Anxiety-related
    if (lowerMessage.includes('anxiety') || lowerMessage.includes('anxious') || lowerMessage.includes('worry') || lowerMessage.includes('worried')) {
      return 'Anxiety can be challenging. Here are some techniques:\n\n1. **Grounding Technique (5-4-3-2-1)**:\n   - Name 5 things you see\n   - 4 things you can touch\n   - 3 things you hear\n   - 2 things you smell\n   - 1 thing you taste\n\n2. **Box Breathing**: Inhale 4s, hold 4s, exhale 4s, hold 4s\n3. **Challenge negative thoughts**: Ask "Is this thought helpful?"\n4. **Physical activity**: Even a short walk can help\n\nRemember, it\'s okay to seek professional help if anxiety is overwhelming.';
    }

    // Sleep-related
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('insomnia')) {
      return 'Good sleep is crucial for mental health! Tips for better sleep:\n\n1. **Consistent schedule** - Go to bed and wake up at the same time\n2. **Bedtime routine** - Relaxing activities before bed\n3. **Limit screens** - No phones/computers 1 hour before sleep\n4. **Meditation before bed** - 10 minutes can help you relax\n5. **Comfortable environment** - Cool, dark, quiet room\n\nHow many hours of sleep are you getting?';
    }

    // Exercise/physical activity
    if (lowerMessage.includes('exercise') || lowerMessage.includes('workout') || lowerMessage.includes('physical') || lowerMessage.includes('activity')) {
      return 'Physical activity is excellent for mental health! Benefits include:\n\n- Reduces stress and anxiety\n- Improves mood (releases endorphins)\n- Better sleep quality\n- Increased energy\n- Improved self-esteem\n\nEven 20-30 minutes of moderate exercise daily can make a big difference. What type of exercise do you enjoy?';
    }

    // Help/Support
    if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('crisis')) {
      return 'I\'m here to help! For immediate support:\n\n**Crisis Resources:**\n- National Suicide Prevention Lifeline: 988 (US)\n- Crisis Text Line: Text HOME to 741741\n- Emergency: 911\n\n**General Support:**\n- Talk to a trusted friend or family member\n- Consider therapy or counseling\n- Join a support group\n- Practice self-care daily\n\nRemember, seeking help is a sign of strength, not weakness.';
    }

    // Self-care
    if (lowerMessage.includes('self-care') || lowerMessage.includes('self care') || lowerMessage.includes('wellness')) {
      return 'Self-care is essential! Here are some ideas:\n\n**Physical:**\n- Regular exercise\n- Healthy eating\n- Adequate sleep\n- Hydration\n\n**Mental:**\n- Meditation/mindfulness\n- Journaling\n- Reading\n- Learning something new\n\n**Emotional:**\n- Expressing feelings\n- Setting boundaries\n- Doing things you enjoy\n- Connecting with others\n\n**Social:**\n- Spending time with loved ones\n- Joining communities\n- Helping others\n\nWhat area would you like to focus on?';
    }

    // General wellness tips
    if (lowerMessage.includes('tip') || lowerMessage.includes('advice') || lowerMessage.includes('suggestion')) {
      return 'Here are some wellness tips:\n\n1. **Track your mood daily** - Helps identify patterns\n2. **Practice gratitude** - Write 3 things you\'re grateful for each day\n3. **Stay hydrated** - Drink plenty of water\n4. **Take breaks** - Don\'t overwork yourself\n5. **Connect with nature** - Spend time outdoors\n6. **Limit social media** - Too much can affect mental health\n7. **Practice mindfulness** - Be present in the moment\n\nWhat specific area would you like tips on?';
    }

    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return 'You\'re welcome! I\'m always here to help. Remember to track your mood, manage stress, and practice self-care. Is there anything else you\'d like to know?';
    }

    // Default response
    return 'I understand you\'re asking about "' + userMessage + '". I can help you with:\n\n- Mood tracking and management\n- Stress reduction techniques\n- Meditation guidance\n- Sleep tips\n- Anxiety management\n- Self-care strategies\n- General wellness advice\n\nWhat would you like to know more about?';
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Simulate bot thinking
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(inputText),
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mt-6">
      {/* Chatbot Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-indigo-700 flex items-center justify-center gap-2 font-medium shadow-md"
      >
        <span>💬</span>
        <span>{isOpen ? 'Close' : 'Open'} Mental Health Assistant</span>
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="mt-4 bg-white rounded-lg shadow-xl border border-gray-200 flex flex-col" style={{ height: '500px' }}>
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              <div>
                <h3 className="font-semibold">Mental Health Assistant</h3>
                <p className="text-xs text-purple-100">Here to help with your wellness</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 text-xl"
            >
              ×
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-primary-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about mood, stress, meditation, or wellness..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Send
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 Try: "How can I reduce stress?" or "Tell me about meditation"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentalHealthChatbot;
