import { useEffect, useRef } from "react";
import "./App.css";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const wrapperRef = useRef(null);
  const cardsRef = useRef([]);

  const cards = [
    {
      id: 1,
      title: "Card One",
      color: "#6366f1",
      content: "The first card in the stack",
    },
    {
      id: 2,
      title: "Card Two",
      color: "#8b5cf6",
      content: "Sliding up from below",
    },
    {
      id: 3,
      title: "Card Three",
      color: "#ec4899",
      content: "Creating depth and motion",
    },
    {
      id: 4,
      title: "Card Four",
      color: "#f59e0b",
      content: "The final card in the sequence",
    },
  ];

  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Wait for refs to be set
    const cardElements = cardsRef.current.filter(Boolean);

    console.log("cardElements", cardElements);

    if (cardElements.length === 0) return;

    const totalCards = cardElements.length;

    // Set initial positions
    cardElements.forEach((card, i) => {
      if (i === 0) {
        // First card starts visible at full scale
        gsap.set(card, {
          y: 0,
          scale: 1,
          opacity: 1,
        });
      } else {
        // Other cards start below the viewport
        // Variable scaling: Card 1 -> 0.8, Card 2 -> 0.9, Card 3 -> 1.0
        const targetScale = i === 1 ? 0.8 : i === 2 ? 0.9 : 1.0;
        gsap.set(card, {
          y: "100%",
          scale: targetScale,
          opacity: 0.5,
        });
      }
    });

    // Create the main timeline
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${(totalCards - 1) * 100}%`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
      },
    });

    // Animate each card sequentially
    cardElements.forEach((card, i) => {
      if (i === 0) {
        // First card scales down to 0.8 and fades to 0.5 as card 2 comes up
        tl.to(
          card,
          {
            scale: 0.8,
            opacity: 0.5,
            duration: 1,
            ease: "power2.inOut",
          },
          i,
        );
      } else {
        const startTime = i - 1;

        // Current card slides up from bottom
        // Variable scaling: Card 1 -> 0.8, Card 2 -> 0.9, Card 3 -> 1.0
        const targetScale = i === 1 ? 0.8 : i === 2 ? 0.9 : 1.0;
        tl.to(
          card,
          {
            y: "0%",
            scale: targetScale,
            opacity: 1,
            duration: 1,
            ease: "power2.inOut",
          },
          startTime,
        );

        // Previous card continues scaling down
        if (i > 0) {
          const prevCard = cardElements[i - 1];
          const prevScale = i - 1 === 0 ? 0.8 : i - 1 === 1 ? 0.8 : 0.9;
          tl.to(
            prevCard,
            {
              scale: prevScale,
              opacity: i === 1 ? 0.5 : 0.3,
              duration: 1,
              ease: "power2.inOut",
            },
            startTime,
          );
        }
      }
    });

    // Update ScrollTrigger when Lenis scrolls
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div className="app">
      <div className="intro-section">
        <h1>Sticky Stack Effect</h1>
        <p>Scroll down to see the magic happen</p>
      </div>

      <div ref={wrapperRef} className="stack-wrapper">
        {cards.map((card, index) => (
          <div
            key={card.id}
            ref={(el) => (cardsRef.current[index] = el)}
            className="stack-card"
            style={{ "--card-color": card.color }}
          >
            <div className="card-content">
              <h2>{card.title}</h2>
              <p>{card.content}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="outro-section">
        <h2>That's the effect!</h2>
        <p>Keep scrolling to see more content</p>
      </div>
    </div>
  );
}

export default App;
