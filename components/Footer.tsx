import React from 'react';
import { MessageCircle, Users, Phone, Mail, MapPin, GraduationCap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">CareerSpot</span>
            </div>
            <p className="text-sm leading-relaxed">
              Empowering KCSE students with data-driven career guidance. Find your path, explore institutions, and secure your future.
            </p>
            <div className="flex gap-4 pt-4">
              <a
                href="https://wa.me/254700000000"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-full transition-colors"
                title="Chat with Admin"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
              <a
                href="https://chat.whatsapp.com/invite/your-group-id"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full transition-colors"
                title="Join Group"
              >
                <Users className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Admin Contacts</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-indigo-400" />
                <span>+254 700 000 000</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-indigo-400" />
                <span>admin@careerspot.co.ke</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-indigo-400" />
                <span>Nairobi, Kenya</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm hover:text-indigo-400 transition-colors">How it works</a></li>
              <li><a href="#" className="text-sm hover:text-indigo-400 transition-colors">KUCCPS Updates</a></li>
              <li><a href="#" className="text-sm hover:text-indigo-400 transition-colors">Career Guidance</a></li>
              <li><a href="#" className="text-sm hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-xs">
          <p>&copy; {new Date().getFullYear()} CareerSpot. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
