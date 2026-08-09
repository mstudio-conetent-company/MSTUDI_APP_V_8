import React, { useState, useEffect } from "react";
import { Wifi, Signal } from "lucide-react";

interface Props {
  darkMode?: boolean;
  transparentBackground?: boolean;
}

export const AndroidStatusBar: React.FC<Props> = ({ transparentBackground = false }) => {
  const [timeStr, setTimeStr] = useState("9:41");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      hours = hours % 12 || 12;
      setTimeStr(`${hours}:${minutes}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const textColor = transparentBackground
    ? "text-white drop-shadow-md"
    : "text-zinc-100";

  return (
    <div
      id="iphone13-status-bar"
      className={`w-full pt-3 pb-1.5 px-6 flex items-center justify-between text-xs font-semibold select-none z-50 ${
        transparentBackground ? "bg-gradient-to-b from-black/70 to-transparent" : "bg-black"
      } ${textColor}`}
    >
      {/* Time Left Side */}
      <div className="flex items-center space-x-1 pl-1">
        <span className="font-semibold text-[13px] tracking-tight">{timeStr}</span>
      </div>

      {/* Right Side Icons: Signal, 5G, Wi-Fi, Battery */}
      <div className="flex items-center space-x-2 pr-1">
        <Signal className="w-3.5 h-3.5 fill-current text-white" />
        <span className="text-[10px] font-black tracking-tight text-white">5G</span>
        <Wifi className="w-3.5 h-3.5 text-white" />
        {/* iOS Battery Pill */}
        <div className="w-5 h-2.5 rounded-[3px] border border-white/80 p-[1.5px] relative flex items-center shrink-0">
          <div className="w-full h-full bg-white rounded-[1px]" />
          <div className="absolute -right-[3px] top-[2px] w-[2px] h-[4px] bg-white/80 rounded-r-[1px]" />
        </div>
      </div>
    </div>
  );
};
