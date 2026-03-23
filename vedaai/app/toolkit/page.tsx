"use client";

import { Wand2 } from "lucide-react";

export default function ToolkitPage() {
  return (
    <div className="w-full relative pb-24 flex flex-col mt-[1px] min-h-[calc(100vh-90px)] animate-fade-up">
      <div className="mb-[14px] pl-1">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#E5F5ED]">
            <span className="w-[8px] h-[8px] rounded-full bg-[#2ECA6A] shadow-[0_0_0_2px_rgba(46,202,106,0.2)]" />
          </div>
          <h1 className="text-[20px] font-bold text-gray-900 tracking-tight">AI Teacher's Toolkit</h1>
        </div>
        <p className="text-[12px] text-[#A3A3A3] font-medium ml-6">Advanced AI tools to streamline your teaching workflow.</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white rounded-[24px] shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-gray-100 max-w-2xl mx-auto w-full mt-8 min-h-[400px]">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-gray-100">
          <Wand2 size={32} className="text-[#303030]" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">AI Toolkit is Coming Soon</h2>
        <p className="text-gray-500">
          We're adding powerful features to help you generate richer content effortlessly.
        </p>
      </div>
    </div>
  );
}
