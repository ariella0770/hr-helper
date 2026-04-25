import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Trophy, 
  LayoutGrid, 
  Upload, 
  RotateCcw, 
  UserPlus, 
  X, 
  AlertCircle,
  Play,
  Download,
  Trash2,
  Copy,
  UserCheck
} from 'lucide-react';
import Papa from 'papaparse';
import confetti from 'canvas-confetti';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Constants ---
const MOCK_DATA = [
  '陈晓明', '林美玲', '黄志强', '王大卫', '李小燕', '张伟华', '孙丽丽', '周杰伦',
  '蔡依林', '林俊杰', '周深', '邓紫棋', '张学友', '刘德华', '黎明', '郭富城',
  '周星驰', '梁朝伟', '林青霞', '王祖贤', '张曼玉', '舒淇', '葛优', '章子怡'
];

// --- Components ---

const Button = ({ 
  children, 
  variant = 'primary', 
  className, 
  ...props 
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success';
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200/50',
    secondary: 'bg-slate-900 text-white hover:bg-slate-800',
    outline: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    danger: 'bg-rose-500 text-white hover:bg-rose-600',
    ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
    success: 'bg-emerald-500 text-white hover:bg-emerald-600',
  };
  
  return (
    <button 
      className={cn(
        'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'draw' | 'group'>('draw');
  const [participants, setParticipants] = useState<string[]>([]);
  const [rawInput, setRawInput] = useState('');
  
  // Lucky Draw State
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawResult, setDrawResult] = useState<string | null>(null);
  const [drawnPool, setDrawnPool] = useState<string[]>([]);
  const [repeatMode, setRepeatMode] = useState(false);
  const [displayWinner, setDisplayWinner] = useState('');
  
  // Grouping State
  const [groupSize, setGroupSize] = useState(4);
  const [groups, setGroups] = useState<string[][]>([]);

  // --- Derived State ---
  const { duplicates, duplicateCount } = useMemo(() => {
    const counts: Record<string, number> = {};
    participants.forEach(p => {
      counts[p] = (counts[p] || 0) + 1;
    });
    const dups = Object.keys(counts).filter(k => counts[k] > 1);
    return { duplicates: new Set(dups), duplicateCount: dups.length };
  }, [participants]);

  // --- Handlers ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      complete: (results) => {
        const names = results.data
          .flat()
          .map((n: any) => String(n).trim())
          .filter(n => n.length > 0);
        
        setParticipants(prev => [...prev, ...names]);
      },
      header: false,
    });
    e.target.value = '';
  };

  const handleAddNames = () => {
    const names = rawInput
      .split(/[\n,，、\s]+/)
      .map(n => n.trim())
      .filter(n => n.length > 0);
    
    setParticipants(prev => [...prev, ...names]);
    setRawInput('');
  };

  const loadMockData = () => {
    setParticipants(MOCK_DATA);
  };

  const removeDuplicates = () => {
    const unique = Array.from(new Set(participants));
    setParticipants(unique);
  };

  const removeParticipant = (index: number) => {
    setParticipants(prev => prev.filter((_, i) => i !== index));
  };

  const clearParticipants = () => {
    if (confirm('确定要清空名单吗？')) {
      setParticipants([]);
      setDrawnPool([]);
      setGroups([]);
      setDrawResult(null);
      setDisplayWinner('');
    }
  };

  // Lucky Draw Logic
  const startDraw = () => {
    if (participants.length === 0) return;
    
    const availablePool = repeatMode 
      ? participants 
      : participants.filter(p => !drawnPool.includes(p));

    if (availablePool.length === 0) {
      alert('所有人都已经中过奖了！');
      return;
    }

    setIsDrawing(true);
    setDrawResult(null);

    let duration = 2500;
    let startTime = Date.now();
    
    const shuffle = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        setDisplayWinner(availablePool[Math.floor(Math.random() * availablePool.length)]);
        requestAnimationFrame(shuffle);
      } else {
        const winner = availablePool[Math.floor(Math.random() * availablePool.length)];
        setDrawResult(winner);
        setDisplayWinner(winner);
        setIsDrawing(false);
        setDrawnPool(prev => [winner, ...prev]); 
        
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#4f46e5', '#a855f7', '#ec4899', '#fbbf24']
        });
      }
    };

    requestAnimationFrame(shuffle);
  };

  // Grouping Logic
  const generateGroups = () => {
    if (participants.length === 0) return;
    
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    const newGroups: string[][] = [];
    
    for (let i = 0; i < shuffled.length; i += groupSize) {
      newGroups.push(shuffled.slice(i, i + groupSize));
    }
    
    setGroups(newGroups);
  };

  const { csvDownloadUrl, csvFileName } = useMemo(() => {
    if (groups.length === 0) return { csvDownloadUrl: '', csvFileName: '' };
    
    const csvData = groups.flatMap((group, idx) => 
      group.map(name => ({ '组别': `第 ${idx + 1} 组`, '姓名': name }))
    );
    
    const csv = "\ufeff" + Papa.unparse(csvData);
    const url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const dateStr = new Date().toISOString().split('T')[0];
    
    return { 
      csvDownloadUrl: url, 
      csvFileName: `HR工具_自动分组结果_${dateStr}.csv` 
    };
  }, [groups]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-xl shadow-slate-200/20 z-20">
        <div className="p-6 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">H</div>
            <span className="text-xl font-bold tracking-tighter text-slate-800">HR <span className="text-indigo-600">Toolkit</span></span>
          </div>

          <nav className="flex bg-slate-100 p-1 rounded-2xl shadow-inner">
            <button
              onClick={() => setActiveTab('draw')}
              className={cn(
                'flex-1 py-2 rounded-xl text-sm font-bold transition-all capitalize flex items-center justify-center gap-2',
                activeTab === 'draw' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <Trophy className="w-4 h-4" /> 抽奖系统
            </button>
            <button
              onClick={() => setActiveTab('group')}
              className={cn(
                'flex-1 py-2 rounded-xl text-sm font-bold transition-all capitalize flex items-center justify-center gap-2',
                activeTab === 'group' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <LayoutGrid className="w-4 h-4" /> 自动分组
            </button>
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* List Management */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">名单导入</h3>
              <Button variant="ghost" className="h-7 px-2 text-[10px]" onClick={loadMockData}>
                <Copy className="w-3 h-3" /> 加载模拟名单
              </Button>
            </div>
            
            <div className="space-y-4">
              <label className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer bg-slate-50 block group">
                <Upload className="w-6 h-6 mx-auto text-slate-400 group-hover:text-indigo-500 mb-2" />
                <span className="text-xs text-slate-600 font-bold block">点击上传 CSV</span>
                <span className="text-[10px] text-slate-400 mt-1 block">支持 Excel 导出的 CSV 格式</span>
                <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
              </label>

              <div className="space-y-2">
                <textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder="或者粘贴姓名... (按回车分隔)"
                  className="w-full h-24 p-4 text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all"
                />
                <Button onClick={handleAddNames} className="w-full py-3 h-12" disabled={!rawInput.trim()}>
                  确认添加
                </Button>
              </div>
            </div>
          </section>

          {/* Stats & Current List */}
          {participants.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">当前名单 ({participants.length})</h3>
                <button onClick={clearParticipants} className="text-slate-400 hover:text-rose-500 transition-colors p-1" title="清空名单">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {duplicateCount > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <div className="flex items-start gap-3 text-amber-800 text-xs font-bold leading-tight">
                    <AlertCircle className="w-5 h-5 shrink-0 text-amber-500" />
                    <p>检测到有 <span className="text-rose-600">{duplicateCount}</span> 组重名成员</p>
                  </div>
                  <Button variant="outline" className="w-full py-2 bg-amber-100/50 border-amber-200 text-amber-800 hover:bg-amber-100 text-[10px]" onClick={removeDuplicates}>
                    <UserCheck className="w-3 h-3" /> 点击一键清理重复项
                  </Button>
                </div>
              )}

              <div className="space-y-1 overscroll-contain">
                {participants.map((name, i) => (
                  <div 
                    key={name + i} 
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl text-xs font-bold group transition-all",
                      duplicates.has(name) ? "bg-amber-100 text-amber-900 border border-amber-200" : "bg-slate-50 text-slate-700 border border-transparent hover:border-slate-200"
                    )}
                  >
                    <span className="truncate">{name}</span>
                    <button onClick={() => removeParticipant(i)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'draw' ? (
            <motion.div
              key="draw-stage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col h-full bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 border border-white relative overflow-hidden"
            >
              {/* Decorative Background */}
              <div className="absolute top-0 right-0 p-12 select-none opacity-5 pointer-events-none">
                <div className="text-9xl font-black text-slate-900 leading-none tracking-tighter">WINNER</div>
              </div>

              {participants.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 border border-slate-100">
                    <Users className="w-12 h-12 text-slate-200" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">现在还没有成员名单</h2>
                  <p className="text-slate-400 mb-8 max-w-sm">请先在左侧导入 CSV 文件或手动输入。为了演示，您可以直接点击下方按钮加载示例名单：</p>
                  <Button onClick={loadMockData} className="px-12 py-5 text-xl rounded-2xl shadow-xl shadow-indigo-100">
                    <Copy className="w-6 h-6" /> 立即加载示例名单
                  </Button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  {/* Drawing Area */}
                  <div className="flex-1 flex flex-col items-center justify-center space-y-16">
                    <div className="relative group">
                      {/* Animated Rings */}
                      {isDrawing && (
                        <div className="absolute inset-0">
                          {[0.8, 1, 1.2].map((delay, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ scale: 0.5, opacity: 0.5 }}
                              animate={{ scale: 2.5, opacity: 0 }}
                              transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.4 }}
                              className="absolute inset-x-0 inset-y-0 m-auto w-32 h-32 bg-indigo-200 rounded-full"
                            />
                          ))}
                        </div>
                      )}
                      
                      <div className={cn(
                        "w-72 h-72 rounded-full flex flex-col items-center justify-center text-white transition-all duration-700 shadow-2xl relative z-10",
                        isDrawing 
                          ? "bg-slate-900 scale-110 shadow-indigo-500/20" 
                          : "bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 shadow-indigo-500/30"
                      )}>
                        <span className="text-white/40 text-[10px] font-black uppercase tracking-[0.4em] mb-4">
                          {isDrawing ? "SHUFFLING..." : "LUCKY STAR"}
                        </span>
                        <h2 className={cn(
                          "text-5xl font-black tracking-tighter px-8 text-center break-words",
                          isDrawing ? "blur-[2px] opacity-70" : "animate-in zoom-in-50 duration-500"
                        )}>
                          {displayWinner || "READY"}
                        </h2>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-10 w-full max-w-sm">
                      <div className="flex items-center gap-6 bg-slate-50 p-2 rounded-3xl border border-slate-100 shadow-inner">
                        <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-2xl shadow-sm border border-slate-50">
                          <label className="flex items-center gap-3 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={repeatMode}
                              onChange={(e) => setRepeatMode(e.target.checked)}
                              className="w-5 h-5 rounded-lg border-slate-200 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                            />
                            <span className="text-sm font-black text-slate-700">重复抽奖</span>
                          </label>
                        </div>
                        <div className="px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                           {repeatMode ? "∞ REPEAT ON" : `REMAINING: ${participants.length - drawnPool.length}`}
                        </div>
                      </div>

                      <Button 
                        onClick={startDraw}
                        disabled={isDrawing || participants.length === 0}
                        className="w-full py-6 text-2xl rounded-[32px] shadow-2xl hover:scale-105 active:scale-95 disabled:hover:scale-100 transition-transform h-24"
                      >
                        {isDrawing ? "进行中..." : "开始抽奖"}
                        {!isDrawing && <Play className="w-8 h-8 fill-current" />}
                      </Button>
                    </div>
                  </div>

                  {/* Winner Records */}
                  <div className="h-48 border-t border-slate-100 p-10 bg-slate-50/30">
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">最近产生的幸运儿</h4>
                      {drawnPool.length > 0 && (
                        <button onClick={() => setDrawnPool([])} className="text-[10px] font-black text-rose-500 hover:underline">清空记录</button>
                      )}
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar whitespace-nowrap">
                      {drawnPool.length === 0 ? (
                        <div className="text-xs text-slate-300 font-bold italic tracking-widest">等待第一位幸运儿诞生...</div>
                      ) : (
                        drawnPool.map((winner, i) => (
                          <motion.div 
                            key={winner + i} 
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            className="inline-flex items-center gap-4 bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm"
                          >
                            <div className={cn(
                              "w-3 h-3 rounded-full",
                              i === 0 ? "bg-amber-400 animate-pulse" : "bg-slate-200"
                            )} />
                            <span className="text-sm font-black text-slate-800">{winner}</span>
                            <span className="text-[10px] font-black text-slate-300">#{drawnPool.length - i}</span>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="group-stage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col h-full gap-8 overflow-hidden"
            >
              {/* Group Toolbar */}
              <div className="bg-white rounded-[40px] p-8 flex flex-col lg:flex-row items-center justify-between gap-8 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-[28px] flex items-center justify-center text-indigo-600 border border-slate-100 shadow-sm">
                    <LayoutGrid className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tighter">智能分组可视化</h3>
                    <p className="text-sm text-slate-400 font-bold">设定人数，系统自动计算最优分配方案</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-3xl border border-slate-100">
                  <div className="flex items-center gap-4 pl-4 pr-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">每组人数</span>
                    <input 
                      type="number" 
                      min="2" 
                      value={groupSize}
                      onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
                      className="w-16 bg-white border border-slate-200 rounded-2xl p-3 text-center text-lg font-black text-indigo-600 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-12"
                    />
                  </div>
                  <Button onClick={generateGroups} disabled={participants.length === 0} className="px-10 h-12 rounded-[20px] shadow-lg">
                    开始分组
                  </Button>
                </div>
              </div>

              {/* Group Results */}
              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                {participants.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-200 border-4 border-dashed border-slate-100 rounded-[56px]">
                    <Users className="w-24 h-24 opacity-10 mb-4" />
                    <p className="text-xl font-black uppercase tracking-[0.4em]">No Names Found</p>
                  </div>
                ) : groups.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center bg-white/40 rounded-[56px] border-4 border-dashed border-slate-100">
                    <LayoutGrid className="w-20 h-20 text-slate-200 mb-6" />
                    <h4 className="text-slate-400 font-black tracking-widest uppercase text-[10px]">点击上方按钮开始计算</h4>
                  </div>
                ) : (
                  <div className="space-y-10 pb-20">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-6">
                      <h4 className="font-black text-slate-400 text-xs tracking-[0.4em] uppercase">最终分组清单 ({groups.length} 组)</h4>
                      <a 
                        href={csvDownloadUrl} 
                        download={csvFileName}
                        className="inline-flex items-center justify-center gap-2 px-6 h-10 rounded-full font-bold transition-all active:scale-95 text-xs bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-100"
                      >
                        <Download className="w-4 h-4" /> 导出 CSV 记录
                      </a>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                      {groups.map((group, groupIdx) => (
                        <motion.div
                          key={groupIdx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: groupIdx * 0.05 }}
                        >
                          <div className="bg-white rounded-[40px] border border-slate-200 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all group/card">
                            <div className="bg-slate-50 px-8 py-5 flex items-center justify-between border-b border-slate-100 group-hover/card:bg-slate-900 transition-colors duration-500">
                              <h4 className="font-black text-[10px] text-slate-400 tracking-[0.2em] uppercase group-hover/card:text-indigo-400">Team {groupIdx + 1}</h4>
                              <span className="text-[10px] font-black text-slate-900 bg-white px-3 py-1 rounded-full group-hover/card:bg-white/10 group-hover/card:text-white">
                                {group.length} 人
                              </span>
                            </div>
                            <div className="p-8 space-y-3">
                              {group.map((name, i) => (
                                <div key={i} className="flex items-center gap-5 text-sm font-bold text-slate-700 bg-slate-50 p-4 rounded-[24px] border border-transparent hover:border-indigo-100 hover:bg-white hover:shadow-sm transition-all">
                                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[10px] text-slate-300 font-black italic shadow-sm">
                                    {i + 1}
                                  </div>
                                  {name}
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
        @keyframes in {
          from { opacity: 0; transform: scale(0.95); margin-top: 10px; }
          to { opacity: 1; transform: scale(1); margin-top: 0px; }
        }
        .animate-in {
          animation: in 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
