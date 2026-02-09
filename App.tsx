
import React, { useState, useCallback, useMemo, useRef } from 'react';
import { AppState, AnalysisResult, Language } from './types';
import { analyzeFacialFeatures } from './services/geminiService';
import CameraView from './components/CameraView';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [birthYear, setBirthYear] = useState<string>('');
  const [birthMonth, setBirthMonth] = useState<string>('');
  const [birthDay, setBirthDay] = useState<string>('');
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [lang, setLang] = useState<Language>('zh');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    zh: {
      title: '面部密码',
      subtitle: '触手可及',
      desc: '融合传统美学比例与 AI 生物识别。精准解析您的面部风水与性格格局。',
      yearLabel: '年份',
      monthLabel: '月份',
      dayLabel: '日期',
      genderLabel: '性别',
      male: '男',
      female: '女',
      initBtn: '开启 3D 扫描',
      uploadBtn: '上传本地照片',
      scanning: '传感器校准中',
      processing: '系统深度计算中',
      scanBtn: '锁定特征点',
      cancelBtn: '取消',
      retryBtn: '重新测算',
      exportBtn: '导出分析报告',
      reportTitle: '深度面相报告',
      archetypeLabel: '核心格局',
      traitsLabel: '生物分类特征分析',
      strengthsLabel: '性格优势',
      weaknessesLabel: '待优特征',
      improvementTitle: '专项优化建议',
      remediesTitle: '天命加持方案',
      styleTitle: '生物美学方案',
      benchmarkTitle: '三停五眼比例对比',
      perfectRatio: '黄金比例参考',
      prosLabel: '面部优势',
      consLabel: '结构不足',
      deviationLabel: '偏差校正建议',
      guidanceTitle: '未来发展战略',
      luckyColor: '幸运颜色',
      luckyNumber: '幸运数字',
      luckyDirection: '幸运方位',
      lifestyle: '生活建议',
      finalOracle: '天命启示录',
      p1: '提取面部特征中...',
      p2: '对比三停五眼比例...',
      p3: '计算黄金契合度...',
      p4: '最终生成预测报告...',
      errTitle: '扫描中断',
      errReturn: '返回首页',
      ver: '系统版本 v9.9',
      phi: '黄金比例契合',
      elem: '五行属性',
      elemDescLabel: '属性特性描述',
      manifestation: '气运显化',
      months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      scan_complete: '分析已完成',
      align_msg: '请正对摄像头，保持特征点锁定。',
      categories: { Crystal: '能量水晶', Wellness: '健康护理', Environment: '环境调理', Fashion: '服饰搭配' },
      elements: { Metal: '金命', Water: '水命', Wood: '木命', Fire: '火命', Earth: '土命' }
    },
    en: {
      title: 'FACE CIPHER',
      subtitle: 'DESTINY SYNC',
      desc: 'Advanced biometric mapping. Bridging ancient physiognomy with quantum AI topology.',
      yearLabel: 'YEAR',
      monthLabel: 'MONTH',
      dayLabel: 'DAY',
      genderLabel: 'GENDER',
      male: 'MALE',
      female: 'FEMALE',
      initBtn: 'INITIALIZE 3D SCAN',
      uploadBtn: 'UPLOAD PHOTO',
      scanning: 'SENSOR CALIBRATING',
      processing: 'QUANTUM PROCESSING',
      scanBtn: 'LOCK TARGET',
      cancelBtn: 'CANCEL',
      retryBtn: 'RE-INITIALIZE SCAN',
      exportBtn: 'EXPORT REPORT',
      reportTitle: 'DEEP BIOMETRIC PROFILE',
      archetypeLabel: 'CORE ARCHETYPE',
      traitsLabel: 'CHARACTER ANALYSIS',
      strengthsLabel: 'STRENGTHS',
      weaknessesLabel: 'GROWTH AREAS',
      improvementTitle: 'OPTIMIZATION STRATEGY',
      remediesTitle: 'DESTINY ENHANCEMENTS',
      styleTitle: 'AESTHETIC PROTOCOL',
      benchmarkTitle: 'PROPORTION BENCHMARK',
      perfectRatio: 'PHI IDEAL REFERENCE',
      prosLabel: 'STRUCTURAL ASSETS',
      consLabel: 'BIOMETRIC FLAWS',
      deviationLabel: 'DEVIATION CORRECTION',
      guidanceTitle: 'STRATEGIC GUIDANCE',
      luckyColor: 'LUCKY COLOR',
      luckyNumber: 'LUCKY NUMBER',
      luckyDirection: 'VECTOR',
      lifestyle: 'LIFESTYLE SYNC',
      finalOracle: 'ORACLE DETERMINATION',
      p1: 'EXTRACTING TOPOLOGY...',
      p2: 'MAPPING PROPORTIONS...',
      p3: 'CALCULATING PHI...',
      p4: 'FINALIZING DESTINY...',
      errTitle: 'SCAN ABORTED',
      errReturn: 'RETURN TO BASE',
      ver: 'ENGINE v9.9',
      phi: 'PHI HARMONY',
      elem: 'ENERGY ELEMENT',
      elemDescLabel: 'ELEMENTAL CHARACTERISTICS',
      manifestation: 'MANIFESTATION',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      scan_complete: 'ANALYSIS COMPLETE',
      align_msg: 'Center your face within the target.',
      categories: { Crystal: 'Crystal', Wellness: 'Wellness', Environment: 'Environment', Fashion: 'Fashion' },
      elements: { Metal: 'Metal', Water: 'Water', Wood: 'Wood', Fire: 'Fire', Earth: 'Earth' }
    }
  }[lang];

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 100 }, (_, i) => (currentYear - i).toString());
  }, []);

  const days = useMemo(() => {
    const daysInMonth = (birthYear && birthMonth) ? new Date(parseInt(birthYear), parseInt(birthMonth), 0).getDate() : 31;
    return Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());
  }, [birthYear, birthMonth]);

  const handleCapture = useCallback(async (base64: string) => {
    setState(AppState.PROCESSING);
    setStatusMsg(t.p1);
    const birthDate = `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`;
    try {
      setTimeout(() => setStatusMsg(t.p2), 1200);
      setTimeout(() => setStatusMsg(t.p3), 2400);
      setTimeout(() => setStatusMsg(t.p4), 3600);
      const analysis = await analyzeFacialFeatures(base64, birthDate, gender, lang);
      setResult(analysis);
      setState(AppState.RESULT);
    } catch (err: any) {
      setErrorMsg(err.message || "SCAN_ENGINE_FAILURE");
      setState(AppState.ERROR);
    }
  }, [birthYear, birthMonth, birthDay, gender, lang, t]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      handleCapture(base64);
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setState(AppState.IDLE);
    setResult(null);
    setErrorMsg('');
  };

  const isFormValid = birthYear !== '' && birthMonth !== '' && birthDay !== '';

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30 overflow-x-hidden print:bg-white print:text-black">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-40 print:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0a1226,black)]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-125"></div>
      </div>

      <nav className="fixed top-0 w-full p-8 flex justify-between items-center z-50 backdrop-blur-3xl border-b border-white/5 print:hidden">
        <div className="text-xl font-black tracking-tighter flex items-center gap-4">
          <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center">
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          </div>
          AURA <span className="text-white/40 font-light italic tracking-[0.1em]">BIOMETRIC</span>
        </div>
        <div className="flex bg-white/10 rounded-full p-1 border border-white/10">
           <button onClick={() => setLang('en')} className={`px-5 py-2 rounded-full text-[10px] mono uppercase font-black transition-all ${lang === 'en' ? 'bg-white text-black shadow-lg' : 'text-white/40'}`}>EN</button>
           <button onClick={() => setLang('zh')} className={`px-5 py-2 rounded-full text-[10px] mono uppercase font-black transition-all ${lang === 'zh' ? 'bg-white text-black shadow-lg' : 'text-white/40'}`}>中文</button>
        </div>
      </nav>

      <main className="relative z-10 w-full max-w-7xl mx-auto px-8 pt-40 pb-40 min-h-screen flex flex-col items-center justify-center">
        
        {state === AppState.IDLE && (
          <div className="text-center space-y-20 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className="space-y-8">
              <h1 className="text-7xl sm:text-[9rem] font-light tracking-tighter leading-tight">
                {t.title} <br />
                <span className="font-black italic bg-gradient-to-r from-blue-400 via-white to-purple-400 bg-clip-text text-transparent">
                  {t.subtitle}
                </span>
              </h1>
              <p className="text-2xl text-white/30 max-w-3xl mx-auto font-light leading-relaxed">
                {t.desc}
              </p>
            </div>

            <div className="max-w-3xl mx-auto p-1.5 rounded-[4rem] bg-white/[0.01] border border-white/10 backdrop-blur-3xl shadow-2xl">
              <div className="p-10 space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] mono uppercase tracking-widest text-white/40 block ml-4 font-black">{t.genderLabel}</label>
                    <div className="flex bg-black/60 border border-white/10 rounded-2xl p-1.5 shadow-inner">
                      <button onClick={() => setGender('male')} className={`flex-1 py-4 rounded-xl text-xs mono font-black transition-all ${gender === 'male' ? 'bg-blue-600 text-white shadow-lg' : 'text-white/20'}`}>{t.male}</button>
                      <button onClick={() => setGender('female')} className={`flex-1 py-4 rounded-xl text-xs mono font-black transition-all ${gender === 'female' ? 'bg-purple-600 text-white shadow-lg' : 'text-white/20'}`}>{t.female}</button>
                    </div>
                  </div>
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] mono uppercase tracking-widest text-white/40 block ml-4 font-black">{t.yearLabel}</label>
                    <select value={birthYear} onChange={(e) => setBirthYear(e.target.value)} className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-5 text-white appearance-none cursor-pointer">
                      <option value="">--</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] mono uppercase tracking-widest text-white/40 block ml-4 font-black">{t.monthLabel}</label>
                    <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)} className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-5 text-white appearance-none cursor-pointer">
                      <option value="">--</option>
                      {t.months.map((m, i) => <option key={i} value={(i + 1).toString()}>{m}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] mono uppercase tracking-widest text-white/40 block ml-4 font-black">{t.dayLabel}</label>
                    <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)} className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-5 text-white appearance-none cursor-pointer">
                      <option value="">--</option>
                      {days.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <button onClick={() => isFormValid && setState(AppState.PERMISSIONS)} disabled={!isFormValid} className={`w-full px-12 py-7 font-black rounded-3xl transition-all uppercase tracking-[0.7em] text-[12px] ${isFormValid ? 'bg-white text-black hover:scale-[1.03]' : 'bg-white/5 text-white/10'}`}>
                    {t.initBtn}
                  </button>
                  <button onClick={() => isFormValid && fileInputRef.current?.click()} disabled={!isFormValid} className={`w-full px-12 py-7 font-black rounded-3xl border border-white/10 transition-all uppercase tracking-[0.7em] text-[12px] ${isFormValid ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-white/5 text-white/10'}`}>
                    {t.uploadBtn}
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                </div>
              </div>
            </div>
          </div>
        )}

        {(state === AppState.PERMISSIONS || state === AppState.SCANNING || state === AppState.PROCESSING) && (
          <div className="w-full flex flex-col items-center space-y-16 animate-in fade-in duration-700">
            <h2 className="text-[12px] mono uppercase tracking-[1em] text-blue-500 font-black animate-pulse">
              {state === AppState.PROCESSING ? t.processing : t.scanning}
            </h2>
            {state === AppState.PROCESSING ? (
              <div className="w-48 h-48 border-t-2 border-blue-500 rounded-full animate-spin"></div>
            ) : (
              <div className="w-full flex flex-col items-center gap-16">
                <CameraView isScanning={state === AppState.SCANNING} onCapture={handleCapture} lang={lang} />
                <div className="flex gap-12">
                   <button onClick={reset} className="px-14 py-5 rounded-full border border-white/10 text-white/30">{t.cancelBtn}</button>
                   {state === AppState.PERMISSIONS && (
                     <button onClick={() => setState(AppState.SCANNING)} className="px-24 py-6 rounded-full bg-blue-600 text-white font-black">{t.scanBtn}</button>
                   )}
                </div>
              </div>
            )}
          </div>
        )}

        {state === AppState.RESULT && result && (
          <div id="report-container" className="w-full space-y-32 animate-in fade-in zoom-in-95 duration-1000 print:text-black">
            <div className="text-center space-y-10 print:hidden">
              <div className="inline-block px-8 py-3 rounded-full border border-blue-500/30 text-blue-400 font-black uppercase">{t.scan_complete}</div>
              <h2 className="text-7xl sm:text-[9rem] font-light tracking-tighter leading-tight">{t.reportTitle}</h2>
              <button onClick={() => window.print()} className="px-10 py-4 rounded-full bg-white/5 border border-white/10 font-black hover:bg-white/10 transition-all flex items-center gap-4 mx-auto group">
                <span className="text-blue-500 group-hover:translate-y-1 transition-transform">↓</span> {t.exportBtn}
              </button>
            </div>

            {/* 1. 核心格局 (Core Archetype) */}
            <div className="bg-white/[0.01] border border-white/5 p-20 rounded-[5rem] flex flex-col items-center text-center space-y-12 backdrop-blur-3xl shadow-2xl print:bg-white">
               <div className="text-[12px] mono uppercase tracking-[1em] text-white/20 font-black">{t.archetypeLabel}</div>
               <h3 className="text-8xl sm:text-[10rem] font-black italic tracking-tighter leading-none">{result.archetype.name}</h3>
               <p className="text-4xl font-light text-blue-100/70 italic px-16">"{result.archetype.description}"</p>
            </div>

            {/* 2. 比例分析 (Facial Analysis & Proportions) */}
            <div className="space-y-16">
               <h3 className="text-5xl font-black tracking-tighter flex items-center gap-10 italic">
                  <span className="w-20 h-[2px] bg-blue-500 shadow-[0_0_10px_#3b82f6]"></span> {t.benchmarkTitle}
               </h3>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div className="bg-white/[0.02] border border-white/5 p-16 rounded-[4.5rem] space-y-12 backdrop-blur-3xl">
                    <p className="text-2xl font-light italic text-white/60 leading-relaxed">{result.facialAnalysis.proportions.benchmarkComparison.idealDeviation}</p>
                    <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/5">
                        <div className="space-y-4">
                           <div className="text-[10px] mono text-emerald-500 font-black uppercase tracking-widest">{t.prosLabel}</div>
                           <ul className="space-y-2">{result.facialAnalysis.proportions.benchmarkComparison.pros.map((p, i) => <li key={i} className="text-lg font-light opacity-80 border-l-2 border-emerald-500/40 pl-4">{p}</li>)}</ul>
                        </div>
                        <div className="space-y-4">
                           <div className="text-[10px] mono text-red-500 font-black uppercase tracking-widest">{t.consLabel}</div>
                           <ul className="space-y-2">{result.facialAnalysis.proportions.benchmarkComparison.cons.map((c, i) => <li key={i} className="text-lg font-light opacity-60 border-l-2 border-red-500/40 pl-4">{c}</li>)}</ul>
                        </div>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-10">
                    <div className="bg-white/[0.02] border border-white/5 p-10 rounded-[3.5rem] flex flex-col items-center justify-center space-y-4">
                      <div className="text-[11px] mono text-white/30 uppercase font-black">{t.elem}</div>
                      <div className="text-4xl font-black text-blue-500">{t.elements[result.facialAnalysis.element as keyof typeof t.elements] || result.facialAnalysis.element}</div>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-10 rounded-[3.5rem] flex flex-col items-center justify-center space-y-4">
                      <div className="text-[11px] mono text-white/30 uppercase font-black">{t.phi}</div>
                      <div className="text-4xl font-black text-purple-500">{result.facialAnalysis.proportions.goldenRatioMatch}%</div>
                    </div>
                    <div className="col-span-2 bg-white/[0.01] border border-white/5 p-12 rounded-[4rem]">
                       <p className="text-xl font-light text-white/70 italic leading-relaxed">{result.facialAnalysis.elementDescription}</p>
                    </div>
                 </div>
               </div>
            </div>

            {/* 3. 性格特征分析 (Personality Traits) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
               <div className="md:col-span-2 bg-white/[0.02] border border-white/5 p-16 rounded-[5rem] space-y-16">
                  <h3 className="text-4xl font-medium tracking-tighter border-b border-white/5 pb-10">{t.traitsLabel}</h3>
                  <div className="grid grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <div className="text-[10px] mono text-emerald-400 font-black uppercase tracking-widest">{t.strengthsLabel}</div>
                        <ul className="space-y-2">{result.personality.traits.map((tr, i) => <li key={i} className="text-xl font-light opacity-80 border-l-2 border-emerald-500/20 pl-4">{tr}</li>)}</ul>
                      </div>
                      <div className="space-y-4">
                        <div className="text-[10px] mono text-red-400 font-black uppercase tracking-widest">{t.weaknessesLabel}</div>
                        <ul className="space-y-2">{result.personality.weaknesses.map((tr, i) => <li key={i} className="text-xl font-light opacity-60 border-l-2 border-red-500/20 pl-4">{tr}</li>)}</ul>
                      </div>
                  </div>
               </div>
               <div className="bg-white/[0.02] border border-white/5 p-14 rounded-[5rem] flex flex-col items-center justify-center text-center space-y-12">
                  <div className="text-[12px] mono uppercase text-white/20 font-black">{t.manifestation}</div>
                  <div className="w-32 h-32 rounded-full border-[10px] border-white/5" style={{ backgroundColor: result.guidance.luckyColor.hex }}></div>
                  <div className="text-3xl font-black">{result.guidance.luckyColor.name}</div>
                  <div className="grid grid-cols-2 w-full gap-8 border-t border-white/5 pt-10">
                      <div><div className="text-[10px] mono text-white/20 mb-2 font-black">{t.luckyNumber}</div><div className="text-4xl font-black text-blue-500">{result.guidance.luckyNumber}</div></div>
                      <div><div className="text-[10px] mono text-white/20 mb-2 font-black">{t.luckyDirection}</div><div className="text-3xl font-bold">{result.guidance.luckyDirection}</div></div>
                  </div>
               </div>
            </div>

            {/* 4. 专项优化建议 (Strategic Optimization) */}
            <div className="col-span-1 md:col-span-3 bg-red-950/10 border border-red-500/10 p-20 rounded-[6rem] space-y-10">
               <h3 className="text-4xl font-black tracking-tighter uppercase italic text-red-400">{t.improvementTitle}</h3>
               <p className="text-3xl font-light text-red-50 leading-relaxed italic border-l-8 border-red-500/30 pl-16 max-w-6xl">{result.guidance.improvementAdvice}</p>
            </div>

            {/* 5. 生物美学方案 (Biological Aesthetic Protocol) - 按要求移至最后部分 */}
            <div className="space-y-16">
               <h3 className="text-5xl font-black tracking-tighter flex items-center gap-10 italic">
                  <span className="w-20 h-[2px] bg-purple-500 shadow-[0_0_10px_#a855f7]"></span> {t.styleTitle}
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {Object.entries(result.styleProtocol).map(([key, item], i) => (
                    <div key={key} className="bg-white/[0.02] border border-white/5 p-12 rounded-[4rem] space-y-8">
                       <div className={`text-[10px] mono text-${['blue', 'purple', 'pink'][i]}-500 font-bold uppercase`}>{item.title}</div>
                       <p className="text-white/70 font-light italic text-2xl leading-relaxed">{item.advice}</p>
                    </div>
                  ))}
               </div>
            </div>

            {/* 6. 天命加持方案 (Destiny Enhancements) - 按要求移至最后部分 */}
            <div className="space-y-16 pt-20">
               <h3 className="text-5xl font-black tracking-tighter flex items-center gap-10 italic">
                  <span className="w-20 h-[2px] bg-blue-500 shadow-[0_0_10px_#3b82f6]"></span> {t.remediesTitle}
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {result.remedies.map((remedy, i) => (
                    <div key={i} className="bg-white/[0.02] border border-white/5 p-12 rounded-[4rem] space-y-8 shadow-2xl">
                       <div className="text-[10px] mono text-blue-500 font-bold uppercase">{t.categories[remedy.category as keyof typeof t.categories] || remedy.category}</div>
                       <h4 className="text-3xl font-black">{remedy.itemName}</h4>
                       <p className="text-white/40 italic text-xl leading-relaxed">{remedy.description}</p>
                       <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-blue-400 font-bold uppercase text-center">{remedy.purpose}</div>
                    </div>
                  ))}
               </div>
            </div>

            {/* 7. 天命启示录 (Final Oracle Prediction) */}
            <div className="col-span-1 md:col-span-3 bg-blue-500/5 border border-blue-500/10 p-20 rounded-[6rem] text-center shadow-2xl">
               <div className="space-y-8">
                  <div className="text-[13px] mono uppercase text-blue-400 tracking-[1em] font-black">{t.finalOracle}</div>
                  <p className="text-5xl font-light text-blue-50 leading-tight italic tracking-tight">"{result.prediction}"</p>
               </div>
            </div>

            <div className="flex justify-center pt-16 pb-32 print:hidden">
               <button onClick={reset} className="px-28 py-8 rounded-full bg-white text-black font-black hover:scale-[1.05] transition-all shadow-xl">{t.retryBtn}</button>
            </div>
          </div>
        )}

        {state === AppState.ERROR && (
          <div className="text-center space-y-16 animate-in fade-in zoom-in-95 max-w-2xl">
             <div className="w-40 h-40 border-4 border-red-500/20 rounded-full flex items-center justify-center mx-auto bg-red-500/5">
                <span className="text-red-500 text-7xl font-light">!</span>
             </div>
             <div className="space-y-8">
                <h2 className="text-5xl font-black uppercase italic">{t.errTitle}</h2>
                <p className="text-white/40 font-light text-2xl italic">{errorMsg}</p>
             </div>
             <button onClick={reset} className="px-20 py-7 rounded-full border border-white/10 text-white/50 font-black">{t.errReturn}</button>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 w-full p-16 flex justify-center items-end z-0 pointer-events-none opacity-20 print:hidden">
        <div className="text-[11px] mono text-white/40 uppercase tracking-[1.5em] font-black italic">AURA BIOMETRIC ENGINE // GLOBAL SYNC</div>
      </footer>
    </div>
  );
};

export default App;
