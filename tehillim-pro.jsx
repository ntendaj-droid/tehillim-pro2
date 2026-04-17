import React, { useState, useEffect } from 'react';

// --- FUNKCJE POMOCNICZE ---
const stripHebrewVowels = (text) => text.replace(/[\u0591-\u05C7]/g, "");

const TehillimPro = () => {
  const [currentChapter, setCurrentChapter] = useState(23);
  const [psalmData, setPsalmData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showVowels, setShowVowels] = useState(true);
  const [selectedWord, setSelectedWord] = useState(null);
  const [completed, setCompleted] = useState([]);
  const [view, setView] = useState('dashboard'); // 'dashboard' lub 'reader'

  // Ładowanie postępów z pamięci przeglądarki
  useEffect(() => {
    const saved = localStorage.getItem('tehillim_progress');
    if (saved) setCompleted(JSON.parse(saved));
  }, []);

  // Pobieranie danych z API Sefaria
  useEffect(() => {
    if (view === 'reader') {
      setLoading(true);
      fetch(`https://www.sefaria.org/api/texts/Psalms.${currentChapter}?context=0&translation=en`)
        .then(res => res.json())
        .then(data => {
          const formatted = data.he.map((heb, i) => ({
            id: i + 1,
            hebrew: heb,
            plain: stripHebrewVowels(heb),
            translation: data.text[i]
          }));
          setPsalmData(formatted);
          setLoading(false);
        })
        .catch(err => {
          console.error("Błąd pobierania:", err);
          setLoading(false);
        });
    }
  }, [currentChapter, view]);

  const toggleComplete = (num) => {
    const newCompleted = completed.includes(num) 
      ? completed.filter(n => n !== num) 
      : [...completed, num];
    setCompleted(newCompleted);
    localStorage.setItem('tehillim_progress', JSON.stringify(newCompleted));
  };

  // --- WIDOK 1: DASHBOARD (MAPA PSALMÓW) ---
  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-serif">
        <div className="max-w-5xl mx-auto">
          <header className="text-center mb-10">
            <h1 className="text-5xl font-extrabold text-slate-900 mb-3 tracking-tight">Tehillim Pro</h1>
            <p className="text-slate-500 text-lg italic">Interaktywna nauka hebrajskiego biblijnego</p>
          </header>

          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-200 mb-10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <h2 className="text-sm font-sans font-bold text-slate-400 uppercase tracking-widest">Twój Postęp</h2>
                <p className="text-4xl font-bold text-slate-800">{completed.length} <span className="text-xl text-slate-400">/ 150</span></p>
              </div>
              <span className="text-4xl font-bold text-blue-600">{Math.round((completed.length / 150) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full transition-all duration-1000 ease-out" 
                style={{ width: `${(completed.length / 150) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-3">
            {Array.from({ length: 150 }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                onClick={() => { setCurrentChapter(num); setView('reader'); }}
                className={`h-14 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 flex items-center justify-center ${
                  completed.includes(num) 
                    ? 'bg-amber-400 text-white shadow-lg shadow-amber-100 border-2 border-amber-500' 
                    : 'bg-white border border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 shadow-sm'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- WIDOK 2: CZYTNIK PSALMU ---
  return (
    <div className="min-h-screen bg-[#fcfbf9] pb-32 font-serif">
      <nav className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200 p-4 flex justify-between items-center z-50">
        <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-blue-600 font-sans font-bold hover:bg-blue-50 px-4 py-2 rounded-xl transition">
          ← Dashboard
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Psalm {currentChapter}</h2>
        <button 
          onClick={() => setShowVowels(!showVowels)} 
          className="text-xs bg-slate-800 text-white px-4 py-2 rounded-full uppercase font-sans font-bold tracking-wider hover:bg-slate-700 transition"
        >
          {showVowels ? 'Ukryj Nikkud' : 'Pokaż Nikkud'}
        </button>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {/* Odtwarzacz Audio (Mechon Mamre) */}
        <div className="bg-slate-900 text-white p-8 rounded-[2rem] mb-12 shadow-2xl flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 text-center md:text-left">
            <p className="text-blue-400 text-xs uppercase font-bold tracking-[0.2em] mb-1">Audio Recytacja</p>
            <h3 className="text-xl">Słuchaj poprawnej wymowy</h3>
          </div>
          <audio 
            controls 
            className="w-full md:w-72"
            src={`https://mechon-mamre.org/mp3/t26${String(currentChapter).padStart(2, '0')}.mp3`}
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="italic text-slate-400">Pobieranie świętego tekstu...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {psalmData.map(v => (
              <div key={v.id} className="group relative">
                <span className="absolute -right-8 top-2 text-slate-300 font-sans text-sm font-bold">{v.id}</span>
                <div className="flex flex-row-reverse flex-wrap gap-x-3 gap-y-5 text-4xl md:text-5xl leading-[4.5rem] text-right mb-6 select-none">
                  {v.hebrew.split(' ').map((word, idx) => (
                    <span 
                      key={idx} 
                      className="cursor-pointer hover:text-blue-600 hover:scale-110 transition-all duration-200"
                      onClick={() => setSelectedWord({ 
                        heb: word, 
                        clean: stripHebrewVowels(word) 
                      })}
                    >
                      {showVowels ? word : stripHebrewVowels(word)}
                    </span>
                  ))}
                </div>
                <p className="text-xl text-slate-500 italic font-sans leading-relaxed border-r-4 border-slate-100 pr-6 mr-2">
                  {v.translation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pasek Dolny akcji */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent pointer-events-none">
        <div className="max-w-xs mx-auto pointer-events-auto">
          <button 
            onClick={() => toggleComplete(currentChapter)}
            className={`w-full py-5 rounded-2xl shadow-2xl font-sans font-black text-lg transition-all active:scale-95 ${
              completed.includes(currentChapter) 
                ? 'bg-green-500 text-white hover:bg-green-600' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {completed.includes(currentChapter) ? '✓ OPANOWANE' : 'OZNACZ JAKO NAUCZONE'}
          </button>
        </div>
      </div>

      {/* Słownik / Modal (Word Inspector) */}
      {selectedWord && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-end justify-center transition-opacity"
          onClick={() => setSelectedWord(null)}
        >
          <div 
            className="bg-white w-full max-w-2xl p-8 rounded-t-[3rem] shadow-2xl transition-transform translate-y-0"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8 cursor-pointer" onClick={() => setSelectedWord(null)}></div>
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-6xl font-serif text-slate-900 mb-2">{selectedWord.heb}</h3>
                <p className="text-slate-400 font-sans tracking-widest uppercase text-xs font-bold">Analiza Morfologiczna</p>
              </div>
              <button onClick={() => setSelectedWord(null)} className="bg-slate-100 p-3 rounded-full text-slate-400 hover:text-slate-900 transition">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                <p className="text-xs text-blue-400 font-bold uppercase mb-2 font-sans">Szoarszim (Rdzeń)</p>
                <p className="text-3xl font-serif text-blue-900 tracking-[0.3em]">Szukanie...</p>
              </div>
              <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                <p className="text-xs text-amber-500 font-bold uppercase mb-2 font-sans">Znaczenie</p>
                <p className="text-lg font-sans text-amber-900 leading-tight">Sprawdź pełny opis w Sefaria Lexicon</p>
              </div>
            </div>

            <a 
              href={`https://www.sefaria.org/lexicon/${selectedWord.clean}`} 
              target="_blank" 
              rel="noreferrer"
              className="block text-center w-full py-5 bg-slate-900 text-white rounded-2xl font-sans font-black text-lg hover:bg-slate-800 shadow-xl transition"
            >
              OTWÓRZ LEKSYKON BDB →
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default TehillimPro;