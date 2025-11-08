import React, { useState, useEffect, useRef, useMemo } from 'react';

// --- HELPER & WRAPPER COMPONENTS ---

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({ children, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      });
    });

    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${className}`}
    >
      {children}
    </div>
  );
};

const TiledTitle: React.FC<{ text: string, className?: string }> = ({ text, className = '' }) => {
    const letters = text.split('');
    return (
        <div className={`flex justify-center items-center gap-1 sm:gap-2 ${className}`}>
            {letters.map((char, index) => (
                char === ' ' ?
                <div key={index} className="w-2 sm:w-4"></div> :
                <div
                    key={index}
                    className="bg-gray-50 border-b-4 border-gray-200 rounded-lg shadow-md flex items-center justify-center
                               w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14
                               transform transition-transform duration-200 hover:scale-105"
                >
                    <span className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-800 select-none">{char}</span>
                </div>
            ))}
        </div>
    );
};

const ShuffleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
  </svg>
);

const CountdownTimer: React.FC<{ targetDate: string }> = ({ targetDate }) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft: { days?: number; hours?: number; minutes?: number; seconds?: number } = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }

    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const hasTimeLeft = Object.keys(timeLeft).length > 0;

  return (
    <section className="py-6 bg-gray-50 border-b border-gray-200">
      <div className="container mx-auto px-4 text-center">
        <AnimatedSection>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-center items-center flex-wrap gap-x-4 gap-y-2 max-w-4xl mx-auto">
            {hasTimeLeft ? (
              <>
                <p className="text-lg text-gray-700">
                  Next draw in <span className="font-bold text-gray-900">{timeLeft.days}</span> days <span className="font-bold text-gray-900">{timeLeft.hours}</span> hrs <span className="font-bold text-gray-900">{timeLeft.minutes}</span> min
                </p>
                <a
                  href="#"
                  className="text-sm font-semibold text-red-600 hover:text-red-800 border border-red-600 rounded-full px-4 py-1 transition-colors"
                  aria-label="Watch the live draw"
                >
                  Watch Live Here
                </a>
              </>
            ) : (
               <a
                  href="#"
                  className="text-lg font-bold text-red-600 hover:text-red-800"
                  aria-label="Watch the live draw"
                >
                  Drawing now — watch live here!
                </a>
            )}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

const AnimatedNumber: React.FC<{ target: number, duration?: number }> = ({ target, duration = 1500 }) => {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const startTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic function for a smooth deceleration
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      const nextValue = Math.floor(easedProgress * target);
      setCurrent(nextValue);
      
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };
    
    // Start the animation
    frameRef.current = requestAnimationFrame(animate);
    
    // Cleanup function to cancel animation frame if component unmounts
    return () => {
        if (frameRef.current) {
            cancelAnimationFrame(frameRef.current);
        }
    };
  }, [target, duration]);
  
  return <span>${current.toLocaleString()}</span>;
};


// --- UI COMPONENTS for DrawSection ---

const TopBanner: React.FC = () => (
    <div className="w-full bg-[#B00020] text-white text-center py-10 px-4">
        <div className="container mx-auto max-w-4xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-wide">
                Win a Wellness Retreat Package valued at <AnimatedNumber target={1000} />
            </h2>
             <p className="mt-4 text-base sm:text-lg">
                Prize value increases with total ticket sales.
            </p>
        </div>
    </div>
);

interface DrawHeaderProps {
  onBackHome: () => void;
}

const DrawHeader: React.FC<DrawHeaderProps> = ({ onBackHome }) => (
  <header className="py-6 px-4 sm:px-6 lg:px-8">
    <div className="container mx-auto">
      <button 
        id="back-home"
        onClick={onBackHome}
        className="text-gray-600 hover:text-gray-900 flex items-center space-x-1 text-sm font-medium bg-transparent border-none p-0 cursor-pointer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        <span>Back to Home</span>
      </button>
    </div>
  </header>
);

const DrawHero: React.FC = () => (
    <section className="text-center pt-12 pb-20 lg:pt-16 lg:pb-24">
        <AnimatedSection>
            <div className="container mx-auto px-4">
                {/* Logo Section */}
                <div className="mb-8">
                    <div className="flex justify-center items-center flex-wrap gap-x-4 gap-y-2">
                        <TiledTitle text="WORD RAFFLE" />
                        <div className="text-4xl md:text-5xl font-bold whitespace-nowrap">
                            <span className="text-gray-500 font-light text-3xl md:text-4xl align-middle pr-2">×</span>
                            <span style={{ color: '#C62828' }} className="mx-1 font-bold">policy</span>
                            <span style={{ color: '#555' }} className="font-normal ml-1">australia</span>
                        </div>
                    </div>
                </div>

                {/* Subtitle & Description */}
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-700 tracking-widest uppercase mt-12">
                    PA WELLNESS DRAW
                </h1>
                <p className="max-w-3xl mx-auto mt-6 text-lg md:text-xl text-gray-600">
                    Every ticket supports evidence-based reform. Choose your 4 letters or let us auto-generate a balanced word.
                </p>
            </div>
        </AnimatedSection>
    </section>
);

const PrizeDetails: React.FC = () => (
    <section className="w-full bg-[#B00020] text-white">
        <div className="container mx-auto px-4 py-10 sm:py-12">
            <AnimatedSection>
                <div>
                    <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">
                        PRIZE — Wellness Retreat Package
                    </h2>
                    <div className="space-y-4 text-base sm:text-lg text-center font-normal max-w-3xl mx-auto">
                        <p>
                            The prize is a growing wellness package. For every ticket sold, 1/6th of the ticket price is added directly to the prize pool, increasing its total value. The more people that participate, the bigger the prize!
                        </p>
                        <p>
                            If multiple winning tickets are drawn, the total final prize value will be shared equally among all winners.
                        </p>
                    </div>
                </div>
            </AnimatedSection>
        </div>
    </section>
);


const HowItWorks: React.FC = () => {
    const steps = [
        { num: '01', title: 'Choose your Word', description: 'Choose 4 distinct letters A–Z or select ‘Balanced Random Set’.' },
        { num: '02', title: 'We Draw Letters', description: 'We draw letters (no repeats).' },
        { num: '03', title: 'Winner Found', description: 'The moment any ticket’s 4 letters all appear, that ticket wins and the draw ends.' }
    ];
    return (
        <section className="py-10 bg-gray-50">
            <div className="container mx-auto px-4">
                <AnimatedSection>
                  <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-lg border border-gray-100">
                    <h2 className="text-4xl font-bold text-center text-gray-800 mb-4">How It Works</h2>
                    <p className="text-xl text-center text-gray-600 mb-16">A simple, fair, and transparent way to win.</p>
                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map(step => (
                            <div key={step.num} className="bg-gray-50 p-8 rounded-2xl border border-gray-200">
                                <span className="text-5xl font-black text-red-200">{step.num}</span>
                                <h3 className="text-2xl font-bold text-gray-800 mt-4 mb-3">{step.title}</h3>
                                <p className="text-gray-600">{step.description}</p>
                            </div>
                        ))}
                    </div>
                  </div>
                </AnimatedSection>
            </div>
        </section>
    );
};

interface TicketFormProps {
    onStartSimulation: (words: string[][]) => void;
}

const TicketForm: React.FC<TicketFormProps> = ({ onStartSimulation }) => {
    const [plan, setPlan] = useState<'single' | 'monthly'>('monthly');
    const [quantity, setQuantity] = useState(3); // Default to 3 pack
    const [words, setWords] = useState<string[][]>([['', '', '', '']]);
    const [error, setError] = useState('');

    const letterInputs = useRef<Array<Array<HTMLInputElement | null>>>([]);
    
    const FOUR_LETTER_WORDS = [
        'JUMP', 'FLEX', 'BRIM', 'VOTE', 'ZINC', 'QUAY', 'PATH', 'SONG', 'MINT', 'GOLD',
        'CUBE', 'DRAG', 'FLOW', 'GREY', 'HYPE', 'LOCK', 'MUST', 'PINK', 'SAND', 'TRAP',
        'VIEW', 'ZONE', 'ACID', 'BODY', 'CLAY', 'DUSK', 'ECHO', 'FILM', 'GOAT', 'HEMP',
        'IRON', 'JOKE', 'KILN', 'LAMP', 'MYTH', 'ONYX', 'PORT', 'QUIZ', 'RACK', 'SWIM',
        'TURF', 'VOID', 'WAVE', 'YELP', 'BANK', 'CORN', 'DUCK', 'FOWL', 'GULF', 'HORN'
    ];

    useEffect(() => {
        // Init with 3 words
        setQuantity(3);
    }, []);

    useEffect(() => {
        // Ensure refs array matches words structure
        letterInputs.current = Array.from({ length: words.length }, (_, i) => letterInputs.current[i] || []);
    }, [words.length]);

    useEffect(() => {
        setWords(currentWords => {
            const newWords = JSON.parse(JSON.stringify(currentWords)); // deep copy
            if (newWords.length < quantity) {
                for (let i = newWords.length; i < quantity; i++) {
                    newWords.push(['', '', '', '']);
                }
            }
            return newWords.slice(0, quantity);
        });
        setError('');
    }, [quantity]);

    useEffect(() => {
        setError('');
    }, [plan]);

    const calculatePrice = (qty: number) => {
        const singlePrice = 20;
        let total = 0;
        
        if (qty === 1) {
            total = 20;
        } else if (qty === 3) {
            total = 50;
        } else if (qty === 6) {
            total = 100;
        }

        const savings = qty * singlePrice - total;
        return { total, savings };
    };

    const { total, savings } = calculatePrice(quantity);

    const generateBalancedWord = () => {
        const underUsedLetters = ['U', 'J', 'Q', 'X', 'Z', 'W', 'Y', 'F', 'N', 'M', 'H', 'K', 'V', 'G', 'B', 'P'];
        for (let i = underUsedLetters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [underUsedLetters[i], underUsedLetters[j]] = [underUsedLetters[j], underUsedLetters[i]];
        }
        return underUsedLetters.slice(0, 4);
    };
    
    const handleShuffleWord = (wordIndex: number) => {
        setError('');
        const randomWord = FOUR_LETTER_WORDS[Math.floor(Math.random() * FOUR_LETTER_WORDS.length)];
        const newWords = [...words];
        newWords[wordIndex] = randomWord.split('');
        setWords(newWords);
    };

    const handleLetterChange = (wordIndex: number, letterIndex: number, value: string) => {
        setError('');
        const newWords = [...words];
        const upperValue = value.toUpperCase().replace(/[^A-Z]/g, '');
        newWords[wordIndex][letterIndex] = upperValue.slice(0, 1);
        setWords(newWords);

        if (upperValue && letterIndex < 3) {
            letterInputs.current[wordIndex]?.[letterIndex + 1]?.focus();
        }
    };

    const handleAutoGenerateBlanks = () => {
        setError('');
        const newWords = words.map(word => {
            const isBlank = word.every(l => l === '');
            if (isBlank) {
                return generateBalancedWord();
            }
            return word;
        });
        setWords(newWords);
    };

    const validateWords = () => {
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const filledLetters = word.filter(l => l !== '');

            if (filledLetters.length !== 4) {
                setError(`Word #${i + 1} is incomplete. Please enter 4 letters.`);
                return false;
            }
            const distinctLetters = new Set(filledLetters);
            if (distinctLetters.size !== 4) {
                setError(`Word #${i + 1} must have 4 distinct letters (A-Z).`);
                return false;
            }
        }
        setError('');
        return true;
    };

    const handleCheckout = () => {
        setError('');
        const hasBlankWord = words.some(word => word.every(l => l === ''));
        if (hasBlankWord) {
            setError("You can’t check out with a blank — click Auto Generate Blanks to fill empty words.");
            return;
        }

        if (validateWords()) {
            // In a real app, this would proceed to payment
            console.log("Validation passed! Ready for checkout.");
        }
    };
    
    const handleSimulate = () => {
        setError('');
        const hasBlankWord = words.some(word => word.every(l => l === ''));
        if (hasBlankWord) {
            setError("You can’t simulate with a blank word. Fill all words or use Auto Generate.");
            return;
        }
        if (validateWords()) {
            onStartSimulation(words);
        }
    };

    const quantityOptions = [
        { qty: 1, price: 20, label: "1 word" },
        { qty: 3, price: 50, label: "3 words" },
        { qty: 6, price: 100, label: "6 words" },
    ];


    return (
        <section className="py-10 bg-gray-50">
            <div className="container mx-auto px-4">
                <AnimatedSection>
                    <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-lg border border-gray-100 max-w-4xl mx-auto">
                        <h2 className="text-4xl font-bold text-center text-gray-800 mb-8">Get Your Ticket</h2>
                        
                        <div className="mb-6">
                            <label className="block text-lg font-semibold text-gray-800 mb-3 text-center">Select Your Plan</label>
                            <fieldset className="grid grid-cols-2 gap-4">
                                <div>
                                    <input type="radio" name="plan" id="single" value="single" checked={plan === 'single'} onChange={() => setPlan('single')} className="hidden peer" />
                                    <label htmlFor="single" className="block text-center p-4 rounded-lg border-2 border-gray-300 cursor-pointer peer-checked:border-red-600 peer-checked:bg-red-50 peer-checked:font-semibold peer-checked:text-red-700 transition-all">
                                        Single
                                    </label>
                                </div>
                                <div>
                                    <input type="radio" name="plan" id="monthly" value="monthly" checked={plan === 'monthly'} onChange={() => setPlan('monthly')} className="hidden peer" />
                                    <label htmlFor="monthly" className="block text-center p-4 rounded-lg border-2 border-gray-300 cursor-pointer peer-checked:border-red-600 peer-checked:bg-red-50 peer-checked:font-semibold peer-checked:text-red-700 transition-all">
                                        Monthly
                                    </label>
                                </div>
                            </fieldset>
                            {plan === 'monthly' && (
                                <p className="text-xs text-center text-gray-500 mt-3">
                                    Renews each month until you cancel. You can switch or cancel any time before the next draw window.
                                </p>
                            )}
                        </div>

                        <div className="space-y-6 border-t border-b border-gray-200 py-8">
                            <div>
                                <label className="block text-lg font-semibold text-gray-800 mb-4 text-center">Select Quantity</label>
                                <div className="flex justify-center items-center gap-4">
                                    {quantityOptions.map(option => (
                                        <button
                                            key={option.qty}
                                            type="button"
                                            onClick={() => setQuantity(option.qty)}
                                            className={`text-center p-4 rounded-lg border-2 w-32 h-28 flex flex-col justify-center items-center transition-all duration-200 cursor-pointer ${
                                                quantity === option.qty
                                                ? 'border-red-600 bg-red-50 shadow-lg scale-105'
                                                : 'border-gray-300 bg-white text-gray-700 hover:border-red-400 hover:bg-red-50'
                                            }`}
                                        >
                                            <span className="block text-xl font-bold text-gray-800">
                                                ${option.price}
                                                {plan === 'monthly' && <span className="font-normal text-base"> / month</span>}
                                            </span>
                                            <span className={`block text-base mt-1 ${quantity === option.qty ? 'text-red-700 font-semibold' : 'text-gray-600'}`}>{option.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className={quantity === 1 ? 'flex justify-center' : 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6'}>
                                {words.map((word, wordIndex) => (
                                    <div key={wordIndex} className={`bg-gray-50 p-4 rounded-lg border border-gray-200 ${quantity === 1 ? 'w-full md:w-1/2' : ''}`}>
                                        <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
                                            <span>Word #{wordIndex + 1}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleShuffleWord(wordIndex)}
                                                className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full hover:bg-red-100"
                                                aria-label={`Shuffle word ${wordIndex + 1}`}
                                                title={`Shuffle word ${wordIndex + 1}`}
                                            >
                                                <ShuffleIcon />
                                            </button>
                                        </label>
                                        <div className="flex items-center justify-between space-x-2 sm:space-x-2">
                                            {word.map((letter, letterIndex) => (
                                                <input
                                                    key={letterIndex}
                                                    ref={el => {
                                                        if (!letterInputs.current[wordIndex]) letterInputs.current[wordIndex] = [];
                                                        letterInputs.current[wordIndex][letterIndex] = el;
                                                    }}
                                                    type="text"
                                                    maxLength={1}
                                                    value={letter}
                                                    onChange={(e) => handleLetterChange(wordIndex, letterIndex, e.target.value)}
                                                    aria-label={`Word ${wordIndex + 1} Letter ${letterIndex + 1}`}
                                                    className="w-12 h-12 text-2xl font-bold text-center border border-gray-300 rounded-lg"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                             <div className="flex items-center justify-start pt-4">
                                <button onClick={handleAutoGenerateBlanks} className="w-full sm:w-auto text-sm text-red-600 font-semibold hover:underline">
                                    Auto-generate Blanks
                                </button>
                            </div>
                        </div>

                        <div className="mt-8 text-center bg-gray-50 p-6 rounded-lg">
                            <h3 className="text-2xl font-bold text-gray-800">
                                {plan === 'single' ? `Total (one-off): $${total}` : `Total (monthly): $${total} / month`}
                            </h3>
                            {savings > 0 && (
                                <p className="text-green-600 font-semibold mt-1">
                                    Bundle savings: ${savings}{plan === 'monthly' ? ' per month' : ''}
                                </p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                                {plan === 'single' ? 'One-off purchase for the next draw.' : 'Recurring monthly charge until you cancel. You’ll be entered each month with these words.'}
                            </p>
                        </div>
                        
                        {error && <p className="text-sm text-center text-red-500 mt-4">{error}</p>}

                        <div className="text-center pt-8 border-t border-gray-200 mt-8 space-y-4">
                            <div className="relative group w-full sm:w-auto mx-auto">
                                <button
                                    onClick={handleCheckout}
                                    className="w-full bg-red-600 text-white font-semibold py-3 px-8 text-lg rounded-lg shadow-md transition-all duration-300 hover:bg-red-700"
                                >
                                    {plan === 'single' ? 'Buy Ticket(s) — Coming Soon' : 'Start Monthly — Coming Soon'}
                                </button>
                                 <span className="absolute bottom-full mb-2 w-max px-2 py-1 bg-gray-700 text-white text-xs rounded-md invisible group-hover:visible left-1/2 -translate-x-1/2">
                                    Checkout coming soon
                                 </span>
                            </div>
                             <div className="w-full sm:w-auto mx-auto">
                                <button
                                    onClick={handleSimulate}
                                    className="w-full bg-gray-600 text-white font-semibold py-3 px-8 text-lg rounded-lg shadow-md transition-all duration-300 hover:bg-gray-700"
                                >
                                    Simulate Draw
                                </button>
                            </div>
                        </div>

                    </div>
                </AnimatedSection>
            </div>
        </section>
    );
};


const Footer: React.FC = () => (
    <footer className="bg-gray-800 text-gray-400 py-10">
        <div className="container mx-auto px-4 text-center text-sm">
            <p>Policy Australia • VGCCC Minor Gaming Compliant • Gambling Regulation Act 2003 (Vic) • ABN 88 123 456 789</p>
        </div>
    </footer>
);

// --- SECTIONS ---

interface HomeSectionProps {
  onViewDraw: () => void;
  onViewDashboard: () => void;
}

const HomeSection: React.FC<HomeSectionProps> = ({ onViewDraw, onViewDashboard }) => (
    <section id="home" className="relative bg-white h-screen w-screen flex flex-col justify-center items-center text-center p-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
            <button
                onClick={onViewDashboard}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors bg-transparent border-none p-0 cursor-pointer"
                aria-label="View Dashboard"
            >
                Dashboard
            </button>
        </div>
        <AnimatedSection>
            <div className="max-w-3xl w-full px-4">
                <TiledTitle text="WORD RAFFLE" />
                <p className="mt-6 text-lg md:text-xl text-gray-600">Partnered with Policy Australia</p>
                <button
                    id="view-draw"
                    onClick={onViewDraw}
                    className="primary mt-8 inline-block bg-red-600 text-white font-semibold py-4 px-10 text-lg rounded-lg shadow-lg hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
                >
                    View Draw
                </button>
            </div>
        </AnimatedSection>
    </section>
);

interface DrawSectionProps {
  onBackHome: () => void;
  onStartSimulation: (words: string[][]) => void;
}

const DrawSection: React.FC<DrawSectionProps> = ({ onBackHome, onStartSimulation }) => {
    // The countdown should be easy to update later by changing a single drawDateTime variable.
    const drawDateTime = new Date();
    drawDateTime.setDate(drawDateTime.getDate() + 29);
    drawDateTime.setHours(drawDateTime.getHours() + 8);
    drawDateTime.setMinutes(drawDateTime.getMinutes() + 12);

    return (
        <section id="draw" className="bg-white">
          <TopBanner />
          <DrawHeader onBackHome={onBackHome} />
          <CountdownTimer targetDate={drawDateTime.toISOString()} />
          <main>
            <DrawHero />
            <HowItWorks />
            <TicketForm onStartSimulation={onStartSimulation} />
            <PrizeDetails />
          </main>
          <Footer />
        </section>
    );
};

interface DashboardSectionProps {
  onBackHome: () => void;
  onLogin: () => void;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({ onBackHome, onLogin }) => (
    <section id="dashboard" className="relative bg-gray-50 h-screen w-screen flex flex-col justify-center items-center text-center p-4">
      <header className="absolute top-0 left-0 w-full py-6 px-4 sm:px-6 lg:px-8">
          <div className="container mx-auto flex justify-start">
              <button 
                  onClick={onBackHome}
                  className="text-gray-600 hover:text-gray-900 flex items-center space-x-1 text-sm font-medium bg-transparent border-none p-0 cursor-pointer"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Back to Home</span>
              </button>
          </div>
      </header>
      <AnimatedSection>
        <div className="max-w-sm w-full bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Admin Login</h1>
          <form onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
            <div className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 text-left">Username</label>
                <input 
                  type="text" 
                  id="username" 
                  name="username" 
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  placeholder="your-username"
                  aria-label="Username"
                />
              </div>
              <div>
                <label htmlFor="password"  className="block text-sm font-medium text-gray-700 text-left">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  placeholder="••••••••"
                  aria-label="Password"
                />
              </div>
            </div>
            <div className="mt-8">
              <button
                  type="submit"
                  className="w-full bg-red-600 text-white font-semibold py-2 px-4 text-lg rounded-lg shadow-md transition-all duration-300 hover:bg-red-700"
              >
                  Login
              </button>
            </div>
          </form>
        </div>
      </AnimatedSection>
    </section>
  );

interface AdminDashboardSectionProps {
    onBackHome: () => void;
}

const MetricCard: React.FC<{ title: string, value: string | number, icon: React.ReactNode, subtext?: string }> = ({ title, value, icon, subtext }) => (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-500 uppercase">{title}</h3>
            <div className="text-red-500 bg-red-100 p-2 rounded-lg">
                {icon}
            </div>
        </div>
        <p className="text-4xl font-bold text-gray-800 mt-4">{value}</p>
        {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
);

const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({ onBackHome }) => {
    // --- Mock Data for Demonstration ---
    const MAX_TICKETS = 10000;
    const singleSales = { '1': 150, '3': 80, '6': 40 }; // purchases: count
    const monthlySales = { '1': 100, '3': 200, '6': 75 };
    const TICKET_PRICES = { '1': 20, '3': 50, '6': 100 };

    const calculateMetrics = (sales: Record<string, number>) => {
        let totalTickets = 0;
        let totalRevenue = 0;
        for (const [pack, count] of Object.entries(sales)) {
            totalTickets += parseInt(pack) * count;
            totalRevenue += TICKET_PRICES[pack as '1'|'3'|'6'] * count;
        }
        return { totalTickets, totalRevenue };
    };

    const singleMetrics = calculateMetrics(singleSales);
    const monthlyMetrics = calculateMetrics(monthlySales);
    
    const totalTicketsSold = singleMetrics.totalTickets + monthlyMetrics.totalTickets;
    const totalRevenue = singleMetrics.totalRevenue + monthlyMetrics.totalRevenue;
    const prizePool = totalRevenue / 6;
    const charityShare = totalRevenue - prizePool;
    const progress = (totalTicketsSold / MAX_TICKETS) * 100;

    const daysRunning = 10;
    const ticketsPerDay = totalTicketsSold / daysRunning;
    const daysToSellOut = (MAX_TICKETS - totalTicketsSold) / ticketsPerDay;
    const projectedSellOutDate = new Date();
    projectedSellOutDate.setDate(projectedSellOutDate.getDate() + daysToSellOut);

    // --- Countdown Timer Logic ---
    const drawDateTime = new Date();
    drawDateTime.setDate(drawDateTime.getDate() + 29);
    drawDateTime.setHours(drawDateTime.getHours() + 8);
    drawDateTime.setMinutes(drawDateTime.getMinutes() + 12);

    const [timeLeft, setTimeLeft] = useState<{ days?: number; hours?: number; minutes?: number }>({});

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(drawDateTime) - +new Date();
            let newTimeLeft: { days?: number; hours?: number; minutes?: number } = {};

            if (difference > 0) {
                newTimeLeft = {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                };
            }
            return newTimeLeft;
        };
        
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [drawDateTime]);

    return (
        <section id="admin-dashboard" className="relative bg-gray-50 min-h-screen w-screen p-4 sm:p-6 lg:p-8">
            <header className="absolute top-0 left-0 w-full py-6 px-4 sm:px-6 lg:px-8">
                <div className="container mx-auto flex justify-start">
                    <button 
                        onClick={onBackHome}
                        className="text-gray-600 hover:text-gray-900 flex items-center space-x-1 text-sm font-medium bg-transparent border-none p-0 cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Back to Home</span>
                    </button>
                </div>
            </header>
            
            <main className="container mx-auto pt-16">
                <AnimatedSection>
                    <div className="text-center mb-8">
                        <h1 className="text-3xl sm:text-4xl font-black text-gray-800">Policy Australia</h1>
                        <h2 className="text-xl sm:text-2xl font-semibold text-red-600">Word Raffle Progress</h2>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 mb-8">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-semibold text-gray-600">Overall Progress</span>
                            <span className="text-sm font-bold text-gray-800">{progress.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-4">
                            <div className="bg-red-600 h-4 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                        </div>
                        <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                            <span>{totalTicketsSold.toLocaleString()} tickets sold</span>
                            <span>Goal: {MAX_TICKETS.toLocaleString()} tickets</span>
                        </div>
                        <div className="flex justify-between items-center mt-4 text-sm text-gray-600 border-t border-gray-200 pt-4">
                            <span className="font-bold">Draw #1</span>
                            {timeLeft.days !== undefined ? (
                                <span className="font-semibold">
                                    Scheduled in: {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m
                                </span>
                            ) : (
                                <span className="font-semibold text-red-600">Drawing in progress</span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <MetricCard 
                            title="Total Revenue" 
                            value={`$${totalRevenue.toLocaleString()}`}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>}
                        />
                         <MetricCard 
                            title="Current Prize Pool" 
                            value={`$${prizePool.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                            subtext="1/6th of total revenue"
                        />
                         <MetricCard 
                            title="Tickets Sold" 
                            value={totalTicketsSold.toLocaleString()}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>}
                        />
                         <MetricCard 
                            title="Charity's Share" 
                            value={`$${charityShare.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                            subtext="5/6th of total revenue"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Sales Breakdown</h3>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-600">Monthly Subscriptions</h4>
                                    <p className="text-2xl font-bold text-gray-800">{monthlyMetrics.totalTickets.toLocaleString()} tickets</p>
                                    <p className="text-md text-green-600">${monthlyMetrics.totalRevenue.toLocaleString()} MRR</p>
                                </div>
                                <div className="border-t border-gray-200 pt-4">
                                    <h4 className="font-semibold text-gray-600">Single Purchases</h4>
                                    <p className="text-2xl font-bold text-gray-800">{singleMetrics.totalTickets.toLocaleString()} tickets</p>
                                    <p className="text-md text-green-600">${singleMetrics.totalRevenue.toLocaleString()} this draw</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Projections & Ratios</h3>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-600">Projected Sell-Out</h4>
                                    <p className="text-2xl font-bold text-gray-800">{projectedSellOutDate.toLocaleDateString('en-AU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="text-sm text-gray-500">Based on ~{Math.round(ticketsPerDay)} tickets/day</p>
                                </div>
                                <div className="border-t border-gray-200 pt-4">
                                    <h4 className="font-semibold text-gray-600">Revenue to Prize Ratio</h4>
                                    <p className="text-2xl font-bold text-gray-800">6 : 1</p>
                                    <p className="text-sm text-gray-500">Fixed ratio by design</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <footer className="mt-12 text-center">
                        <button
                            type="button"
                            className="inline-flex items-center gap-2 bg-gray-100 text-gray-800 font-semibold py-2 px-5 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-200 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                            <span>Resources</span>
                        </button>
                         <p className="text-xs text-gray-500 mt-2">View pitch material, sales scripts, and tips.</p>
                    </footer>

                </AnimatedSection>
            </main>
        </section>
    );
};

interface SimulationSectionProps {
    userWords: string[][];
    onBackToDraw: () => void;
}

const VALID_FOUR_LETTER_WORDS = [
    'ABLE', 'ACID', 'AGED', 'ALSO', 'AREA', 'ARMY', 'AWAY', 'BACK', 'BAND', 'BANK', 'BASE', 'BATH', 'BEAR', 'BEAT', 'BELT', 'BEST', 'BIRD', 'BLOW', 'BLUE', 'BOAT', 'BODY', 'BOND', 'BONE', 'BOTH', 'BOWL', 'BURN', 'BUSH', 'BUSY', 'CAKE', 'CALM', 'CAME', 'CARD', 'CARE', 'CASE', 'CASH', 'CAST', 'CHAT', 'CHIP', 'CITY', 'CLUB', 'COAL', 'COAT', 'CODE', 'COLD', 'COME', 'COPY', 'CORE', 'COST', 'CREW', 'CROP', 'DARK', 'DATE', 'DEBT', 'DECK', 'DESK', 'DIET', 'DIRT', 'DONE', 'DOWN', 'DRAW', 'DRINK', 'DRIVE', 'DROP', 'DRUG', 'DUST', 'DUTY', 'EARN', 'ELSE', 'EVIL', 'EXIT', 'FACE', 'FACT', 'FAIL', 'FAIR', 'FARM', 'FAST', 'FATE', 'FEAR', 'FELT', 'FILE', 'FILM', 'FIND', 'FINE', 'FIRE', 'FIRM', 'FISH', 'FIVE', 'FLAT', 'FORM', 'FOUR', 'FROM', 'FUEL', 'FUND', 'GAIN', 'GAME', 'GATE', 'GAVE', 'GIFT', 'GIRL', 'GIVE', 'GLAD', 'GOLD', 'GONE', 'GRAY', 'GREY', 'GROW', 'HAIR', 'HALF', 'HAND', 'HANG', 'HARD', 'HARM', 'HATE', 'HAVE', 'HELD', 'HELP', 'HERO', 'HIRE', 'HOLD', 'HOLE', 'HOLY', 'HOME', 'HOPE', 'HOUR', 'HUGE', 'ICON', 'IRON', 'ITEM', 'JOIN', 'JOKE', 'JUMP', 'JURY', 'JUST', 'KIND', 'KING', 'LADY', 'LAKE', 'LAND', 'LAST', 'LATE', 'LEFT', 'LIFE', 'LIFT', 'LIKE', 'LINE', 'LINK', 'LIST', 'LIVE', 'LOAD', 'LOAN', 'LOCK', 'LONG', 'LOSE', 'LOST', 'LOVE', 'LUCK', 'MADE', 'MAIL', 'MAIN', 'MAKE', 'MALE', 'MANY', 'MARK', 'MEAL', 'MENU', 'MILE', 'MIND', 'MINE', 'MODE', 'MORE', 'MOST', 'MOVE', 'MUCH', 'MUST', 'NAME', 'NAVY', 'NEXT', 'NICE', 'NOSE', 'NOTE', 'OKAY', 'ONCE', 'ONLY', 'OPEN', 'OVER', 'OWN', 'PAGE', 'PAIN', 'PAINT', 'PAIR', 'PALE', 'PALM', 'PARK', 'PART', 'PAST', 'PATH', 'PINK', 'PIPE', 'PLAN', 'PLAY', 'PLOT', 'PLUS', 'POEM', 'POET', 'POLE', 'PORT', 'POST', 'PURE', 'PUSH', 'RACE', 'RAIN', 'RARE', 'RATE', 'RELY', 'REST', 'RICE', 'RICH', 'RIDE', 'RING', 'RISE', 'RISK', 'ROAD', 'ROLE', 'ROSE', 'RULE', 'RUSH', 'SAFE', 'SAID', 'SAKE', 'SALE', 'SALT', 'SAME', 'SAND', 'SAVE', 'SAY', 'SEA', 'SEND', 'SENT', 'SHIP', 'SHOP', 'SHOT', 'SHOW', 'SIDE', 'SIGN', 'SING', 'SITE', 'SIZE', 'SKIN', 'SKY', 'SNOW', 'SOFT', 'SOIL', 'SOLD', 'SOME', 'SONG', 'SORT', 'SPOT', 'STAR', 'STAY', 'STOP', 'SUCH', 'SUIT', 'SUN', 'SURE', 'TAKE', 'TALE', 'TANK', 'TAPE', 'TASK', 'TEND', 'TERM', 'TEXT', 'THAN', 'THEY', 'THIN', 'THIS', 'THUS', 'TIME', 'TINY', 'TONE', 'TOUR', 'TOWN', 'TRIP', 'TRUE', 'TUNE', 'TURN', 'TWIN', 'TYPE', 'UNIT', 'UPON', 'USED', 'USER', 'VAST', 'VERY', 'VICE', 'VIEW', 'VOTE', 'WAIT', 'WAKE', 'WALK', 'WANT', 'WARM', 'WASH', 'WAVE', 'WEAK', 'WEST', 'WHAT', 'WHEN', 'WIDE', 'WIFE', 'WILD', 'WIND', 'WINE', 'WING', 'WISH', 'WITH', 'WORD', 'WORK', 'YARD', 'YOUR'
];

const SimulationSection: React.FC<SimulationSectionProps> = ({ userWords, onBackToDraw }) => {
    const [randomEntries, setRandomEntries] = useState<string[][]>([]);
    const [drawnLetters, setDrawnLetters] = useState<string[]>([]);
    const [isSimulating, setIsSimulating] = useState(false);
    const [winners, setWinners] = useState<{ ticket: string[]; type: 'user' | 'random', index?: number }[]>([]);
    const simulationInterval = useRef<number | null>(null);

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    const generateRandomWord = (): string[] => {
        // 70% of the time, use a real word. 30% of the time, a random combo.
        if (Math.random() < 0.7) {
            const word = VALID_FOUR_LETTER_WORDS[Math.floor(Math.random() * VALID_FOUR_LETTER_WORDS.length)];
            return word.split('');
        }
        const shuffled = [...alphabet].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 4);
    };

    useEffect(() => {
        // Generate 1000 random entries on mount
        const entries: string[][] = [];
        const existingWords = new Set(userWords.map(w => w.join('')));
        
        while (entries.length < 1000) {
            const newWord = generateRandomWord();
            const newWordStr = newWord.join('');
            if (!existingWords.has(newWordStr)) {
                entries.push(newWord);
                existingWords.add(newWordStr);
            }
        }
        setRandomEntries(entries);
    }, []);

    const resetSimulation = () => {
        setIsSimulating(false);
        setDrawnLetters([]);
        setWinners([]);
        if (simulationInterval.current) {
            clearInterval(simulationInterval.current);
            simulationInterval.current = null;
        }
    };
    
    const startSimulation = () => {
        resetSimulation();
        setIsSimulating(true);
    
        const userWins = Math.random() < 0.2 && userWords.length > 0;
        let lettersToDraw: string[];
    
        if (userWins) {
            // --- Rigged "User Wins" Scenario ---
            // 1. Pick a random user word to be the winner
            const winningUserWord = userWords[Math.floor(Math.random() * userWords.length)];
            
            // 2. The first 4 drawn letters will be from this word, shuffled
            const firstFourLetters = [...winningUserWord].sort(() => 0.5 - Math.random());
            
            // 3. The rest of the alphabet, excluding those 4 letters, are shuffled
            const remainingAlphabet = alphabet.filter(l => !winningUserWord.includes(l));
            const shuffledRemaining = remainingAlphabet.sort(() => 0.5 - Math.random());
            
            // 4. Combine them to form the full draw order
            lettersToDraw = [...firstFourLetters, ...shuffledRemaining];
            
        } else {
            // --- Regular "Fair" Scenario ---
            lettersToDraw = [...alphabet].sort(() => 0.5 - Math.random());
        }
    
        let drawIndex = 0;
        let currentDrawnLetters: string[] = [];
    
        simulationInterval.current = window.setInterval(() => {
            if (drawIndex >= lettersToDraw.length) {
                // Stop if all letters are drawn
                setIsSimulating(false);
                if (simulationInterval.current) {
                    clearInterval(simulationInterval.current);
                    simulationInterval.current = null;
                }
                return;
            }
    
            const newDrawnLetter = lettersToDraw[drawIndex];
            currentDrawnLetters.push(newDrawnLetter);
            setDrawnLetters([...currentDrawnLetters]);
    
            const newlyFoundWinners: { ticket: string[]; type: 'user' | 'random'; index?: number }[] = [];
            const drawnLettersSet = new Set(currentDrawnLetters);
    
            const checkForWinner = (ticket: string[]) => {
                return ticket.every(letter => drawnLettersSet.has(letter));
            };
    
            // Check user words
            for (const userWord of userWords) {
                if (checkForWinner(userWord)) {
                    newlyFoundWinners.push({ ticket: userWord, type: 'user' });
                }
            }
            
            // Check random entries
            for (let i = 0; i < randomEntries.length; i++) {
                const randomWord = randomEntries[i];
                if (checkForWinner(randomWord)) {
                    newlyFoundWinners.push({ ticket: randomWord, type: 'random', index: i });
                }
            }
    
            if (newlyFoundWinners.length > 0) {
                setWinners(newlyFoundWinners);
                setIsSimulating(false);
                if (simulationInterval.current) {
                    clearInterval(simulationInterval.current);
                    simulationInterval.current = null;
                }
                return; // Stop the simulation
            }
    
            drawIndex++;
        }, 1000); // Draw a letter every 1s
    };
    
    const isWinningTicket = (ticket: string[]): boolean => {
        const ticketStr = ticket.join('');
        return winners.some(w => w.ticket.join('') === ticketStr);
    };
    
    const hasUserWon = winners.some(w => w.type === 'user');

    const [displayedEntriesInfo, setDisplayedEntriesInfo] = useState<{
        entries: string[][];
        range: string;
    }>({ entries: [], range: '' });

    useEffect(() => {
        // Don't do anything until random entries are generated
        if (randomEntries.length === 0) {
            setDisplayedEntriesInfo({ entries: [], range: '' });
            return;
        }
        
        const first100 = randomEntries.slice(0, 100);
        
        // Default state before or after simulation
        if (winners.length === 0) {
            setDisplayedEntriesInfo({
                entries: first100,
                range: `1-100`
            });
            return;
        }

        const firstRandomWinner = winners.find(w => w.type === 'random' && typeof w.index === 'number');

        // If only a user won, show the first 100
        if (!firstRandomWinner) {
            setDisplayedEntriesInfo({
                entries: first100,
                range: `1-100`
            });
            return;
        }

        // If a random entry won, show the page it's on
        const winnerIndex = firstRandomWinner.index!;
        const pageIndex = Math.floor(winnerIndex / 100);
        const startIndex = pageIndex * 100;
        const pageEntries = randomEntries.slice(startIndex, startIndex + 100);

        setDisplayedEntriesInfo({
            entries: pageEntries,
            range: `${startIndex + 1}-${startIndex + pageEntries.length}`
        });

    }, [randomEntries, winners]);


    return (
        <section id="simulation" className="relative bg-gray-50 min-h-screen w-screen p-4 sm:p-6 lg:p-8">
            <header className="absolute top-0 left-0 w-full py-6 px-4 sm:px-6 lg:px-8">
                <div className="container mx-auto flex justify-start">
                    <button 
                        onClick={onBackToDraw}
                        className="text-gray-600 hover:text-gray-900 flex items-center space-x-1 text-sm font-medium bg-transparent border-none p-0 cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Back to Draw Page</span>
                    </button>
                </div>
            </header>

            <main className="container mx-auto pt-16">
                 <AnimatedSection>
                    <div className="text-center mb-8">
                        <h1 className="text-3xl sm:text-4xl font-black text-gray-800">Draw Simulation</h1>
                        <p className="text-lg text-gray-600 mt-2">See how the Word Raffle works in real-time.</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 mb-8 max-w-4xl mx-auto">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Your Words:</h2>
                        <div className="flex flex-wrap justify-center gap-4 mb-6">
                            {userWords.map((word, index) => {
                                const isWinner = isWinningTicket(word);
                                const winnerClass = isWinner ? 'bg-green-200 border-green-400' : 'bg-red-50 border-red-200';
                                
                                return (
                                    <div key={index} className={`flex gap-2 p-3 border-2 rounded-lg transition-all duration-300 ${winnerClass} ${isWinner ? 'scale-110 shadow-lg' : ''}`}>
                                        {word.map((letter, i) => {
                                            const isDrawn = drawnLetters.includes(letter);
                                            let letterClass = 'w-10 h-10 flex items-center justify-center font-bold text-xl rounded-md shadow-sm transition-colors duration-300';
                                            if (isWinner) {
                                                letterClass += ' bg-white text-green-800';
                                            } else if (isDrawn) {
                                                letterClass += ' bg-yellow-200 text-yellow-800';
                                            } else {
                                                letterClass += ' bg-white text-red-700';
                                            }
                                            return (
                                                <span key={i} className={letterClass}>
                                                    {letter}
                                                </span>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="text-center border-t border-gray-200 pt-6">
                            <button
                                onClick={startSimulation}
                                disabled={isSimulating}
                                className="bg-red-600 text-white font-semibold py-3 px-8 text-lg rounded-lg shadow-md transition-all duration-300 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isSimulating ? 'Running Simulation...' : 'Simulate The Draw'}
                            </button>
                            {winners.length > 0 && !isSimulating && (
                                <button onClick={resetSimulation} className="ml-4 text-sm text-gray-500 hover:underline">
                                    Reset
                                </button>
                            )}
                        </div>

                        {drawnLetters.length > 0 && (
                             <div className="mt-8">
                                <h3 className="text-lg font-semibold text-center text-gray-700 mb-4">Letters Drawn ({drawnLetters.length}):</h3>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {drawnLetters.map(letter => (
                                        <div key={letter} className="w-10 h-10 flex items-center justify-center bg-gray-200 text-gray-800 font-bold text-xl rounded-full shadow-inner">
                                            {letter}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {winners.length > 0 && (
                            <div className="mt-8 text-center p-6 bg-green-50 border-2 border-green-200 rounded-lg winner-announcement">
                                <h3 className="text-2xl font-bold text-green-700">We have {winners.length > 1 ? `${winners.length} winners!` : 'a winner!'}</h3>
                                 <p className="text-lg text-gray-800 mt-2">
                                    The winning word{winners.length > 1 ? 's are' : ' is'}:
                                </p>
                                <div className="flex flex-wrap justify-center gap-2 mt-2">
                                    {winners.map((winner, index) => (
                                         <strong key={index} className="text-green-800 bg-green-200 px-2 py-1 rounded">{winner.ticket.join('')}</strong>
                                    ))}
                                </div>
                                {hasUserWon && <p className="mt-4 text-xl font-bold text-green-600 animate-pulse">🎉 Congratulations, you won the simulation! 🎉</p>}
                            </div>
                        )}
                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 max-w-4xl mx-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-800">Other Entries in this Simulation</h3>
                            {displayedEntriesInfo.range && (
                                <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                    Showing {displayedEntriesInfo.range} of {randomEntries.length.toLocaleString()} total
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 text-center text-sm font-mono text-gray-500">
                           {displayedEntriesInfo.entries.map((entry, index) => {
                                const isWinner = isWinningTicket(entry);
                                return (
                                    <div key={index} className={`p-1 rounded transition-all duration-300 ${isWinner ? 'bg-green-200 text-green-800 font-bold scale-110' : 'bg-gray-100'}`}>
                                        {entry.join('')}
                                    </div>
                                );
                           })}
                        </div>
                    </div>

                 </AnimatedSection>
            </main>
        </section>
    );
};


// --- MAIN APP COMPONENT ---

export default function App() {
    const [view, setView] = useState('home');
    const [outgoingView, setOutgoingView] = useState<string | null>(null);
    const [simulationWords, setSimulationWords] = useState<string[][]>([['', '', '', '']]);
    
    // Scroll to top when view changes for better UX
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [view]);

    const changeView = (newView: string) => {
        if (newView === view) return;
        setOutgoingView(view);
        setView(newView);

        // After animation, remove outgoing view
        setTimeout(() => {
            setOutgoingView(null);
        }, 400); // Must match animation duration in styles.css
    };

    const handleViewDraw = () => changeView('draw');
    const handleBackHome = () => changeView('home');
    const handleViewDashboard = () => changeView('dashboard');
    const handleLogin = () => changeView('adminDashboard');
    const handleStartSimulation = (words: string[][]) => {
        setSimulationWords(words);
        changeView('simulation');
    };
    const handleBackToDraw = () => changeView('draw');


    const renderView = (v: string) => {
        switch (v) {
            case 'home':
                return <HomeSection onViewDraw={handleViewDraw} onViewDashboard={handleViewDashboard} />;
            case 'draw':
                return <DrawSection onBackHome={handleBackHome} onStartSimulation={handleStartSimulation} />;
            case 'dashboard':
                return <DashboardSection onBackHome={handleBackHome} onLogin={handleLogin} />;
            case 'adminDashboard':
                return <AdminDashboardSection onBackHome={handleBackHome} />;
            case 'simulation':
                return <SimulationSection userWords={simulationWords} onBackToDraw={handleBackToDraw} />;
            default:
                return null;
        }
    };

    return (
        <div className="page-container">
            <div className="page page-enter" key={view}>
                {renderView(view)}
            </div>
            {outgoingView && (
                <div className="page page-exit" key={outgoingView}>
                    {renderView(outgoingView)}
                </div>
            )}
        </div>
    );
}