/* ───────────────────────────────────────────────────────
   Smart Lab – Lab Workspace (Main Experiment View)
   Orchestrates the lab canvas, chat, steps, and metrics
   ─────────────────────────────────────────────────────── */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Experiment, ChatMessage, CircuitState } from '../../types';
import { SimulationState } from '../../engine/SimulationState';
import { LabAgent } from '../../agents/LabAgent';
import LabCanvas from './LabCanvas';
import type { CanvasLabState } from './LabCanvas';
import type { LabCanvasHandle } from './LabCanvas';
import ChatInterface from './ChatInterface';
import StepsTracker from './StepsTracker';
import MetricsPanel from './MetricsPanel';
import MaterialsPalette from './MaterialsPalette';
import ReactionsPanel from './ReactionsPanel';

interface Props {
  experiment: Experiment;
  onBack: () => void;
}

export default function LabWorkspace({ experiment, onBack }: Props) {
  const simRef = useRef<SimulationState>(new SimulationState());
  const agentRef = useRef<LabAgent>(new LabAgent(experiment, simRef.current));
  const canvasHandleRef = useRef<LabCanvasHandle>(null);

  const [labState, setLabState] = useState<CanvasLabState>(simRef.current.getLabState());
  const [circuitState, setCircuitState] = useState<CircuitState>(simRef.current.getCircuitState());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Subscribe to simulation state changes
  useEffect(() => {
    const sim = simRef.current;
    const unsubscribe = sim.subscribe(() => {
      setLabState(sim.getLabState());
      setCircuitState(sim.getCircuitState());
    });

    // Send welcome message
    const welcome = agentRef.current.getWelcomeMessage();
    setMessages([welcome]);

    return unsubscribe;
  }, []);

  // Handle student message
  const handleSendMessage = useCallback(async (text: string) => {
    const studentMsg: ChatMessage = {
      id: `student-${Date.now()}`,
      role: 'student',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, studentMsg]);
    setIsProcessing(true);

    try {
      // 1. Detect intent WITHOUT mutating state
      const intent = await agentRef.current.detectIntent(text);

      if (!intent) {
        // Pure question / RAG — no animation needed
        const responses = agentRef.current.answerQuestion(text);
        setMessages(prev => [...prev, ...responses]);
        return;
      }

      // 2. Determine which hand animation to play
      const animPromise = playHandAnimationForIntent(intent);

      // 3. Wait for animation (state mutates at the onMutate keyframe inside)
      if (animPromise) {
        await animPromise;
      }

      // 4. NOW execute the intent (mutate state + generate messages)
      const responses = await agentRef.current.executeAndRespond(intent);

      setMessages(prev => [...prev, ...responses]);
      setCurrentStep(agentRef.current.getCurrentStep());
      setCompletedSteps(agentRef.current.getCompletedSteps());
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `error-${Date.now()}`,
        role: 'agent',
        content: '❌ Something went wrong. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  /**
   * Play the matching hand animation for a detected intent.
   * The animation is purely visual — state mutation happens AFTER
   * the animation completes, when executeAndRespond() is called.
   */
  const playHandAnimationForIntent = useCallback((intent: { action: string; targets: string[] }) => {
    const handle = canvasHandleRef.current;
    if (!handle) return null;

    const layout = handle.getLayout();
    const { cx, lemonY } = layout;
    const ls = simRef.current.getLabState();
    const isVolcano = experiment.id === 'volcano-eruption';

    // Use a no-op for onMutate — actual state change is in executeAndRespond
    const noop = () => {};

    if (isVolcano) {
      // Volcano experiment animations
      const baseY = layout.lemonY; // reuse lemonY as generic target area
      const volcanoTop = baseY - 120;
      switch (intent.action) {
        case 'ADD_MATERIAL': {
          const matId = intent.targets[0];
          if (matId === 'volcano-model') {
            return handle.playPickAndPlace(cx, baseY, 'volcano-model', noop);
          } else if (matId === 'baking-soda') {
            return handle.playPickAndPlace(cx, volcanoTop, 'baking-soda', noop);
          } else if (matId === 'warm-water') {
            return handle.playPickAndPlace(cx, volcanoTop, 'warm-water', noop);
          } else if (matId === 'dish-soap') {
            return handle.playPickAndPlace(cx + 10, volcanoTop, 'dish-soap', noop);
          } else if (matId === 'food-coloring') {
            return handle.playPickAndPlace(cx - 10, volcanoTop, 'food-coloring', noop);
          } else if (matId === 'vinegar') {
            return handle.playPickAndPlace(cx, volcanoTop - 20, 'vinegar', noop);
          }
          return null;
        }
        default:
          return null;
      }
    }

    // Lemon battery animations
    const firstLemonX = cx - ((Math.max(ls.lemons, 1) - 1) / 2) * 130;

    switch (intent.action) {
      case 'ADD_MATERIAL': {
        const matId = intent.targets[0];
        if (matId === 'lemon') {
          // Place where the new lemon will appear
          const newLemonCount = ls.lemons + 1;
          const newLemonX = cx + ((newLemonCount - 1) - (newLemonCount - 1) / 2) * 130;
          return handle.playPickAndPlace(newLemonX || cx, lemonY, 'lemon', noop);
        } else if (matId === 'zinc-nail') {
          return handle.playPickAndPlace(firstLemonX - 40, lemonY - 30, 'zinc-nail', noop);
        } else if (matId === 'copper-wire') {
          return handle.playPickAndPlace(firstLemonX + 40, lemonY - 30, 'copper-wire', noop);
        } else if (matId === 'led') {
          const ledX = cx + (Math.max(ls.lemons, 1) * 0.5) * 130 + 50;
          return handle.playPickAndPlace(ledX, lemonY - 60, 'led', noop);
        }
        return null;
      }
      case 'ROLL_LEMON':
        return handle.playRoll(firstLemonX, lemonY, noop);

      case 'INSERT_INTO': {
        const mat = intent.targets[0];
        const offsetX = mat === 'zinc-nail' ? -22 : 22;
        const item = mat === 'zinc-nail' ? 'zinc-nail' : 'copper-wire';
        return handle.playInsert(firstLemonX, lemonY, item, offsetX, noop);
      }
      case 'CONNECT_WIRE': {
        const lastLemonX = cx + ((Math.max(ls.lemons, 1) - 1) / 2) * 130;
        const ledX = cx + (Math.max(ls.lemons, 1) * 0.5) * 130 + 50;
        return handle.playConnect(lastLemonX + 22, lemonY - 50, ledX, lemonY - 30, 'led', noop);
      }
      case 'ADD_SERIES_CELL': {
        const newLemonX = cx + ((ls.lemons + 1 - 1) / 2) * 130;
        return handle.playPickAndPlace(newLemonX, lemonY, 'lemon', noop);
      }
      case 'REVERSE_LED': {
        const ledX = cx + (Math.max(ls.lemons, 1) * 0.5) * 130 + 50;
        return handle.playFlip(ledX, lemonY - 60, 'led', noop);
      }
      default:
        return null;
    }
  }, []);

  // Quick-add material from palette
  const handleAddMaterial = useCallback((materialId: string) => {
    const mat = experiment.materials.find(m => m.id === materialId);
    if (mat) {
      handleSendMessage(`Take the ${mat.name}`);
    }
  }, [experiment, handleSendMessage]);

  const handleReset = useCallback(() => {
    simRef.current.reset();
    const agent = new LabAgent(experiment, simRef.current);
    agentRef.current = agent;
    setMessages([agent.getWelcomeMessage()]);
    setCurrentStep(0);
    setCompletedSteps([]);
  }, [experiment]);

  return (
    <div className="smart-lab">
      {/* Header */}
      <div className="lab-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={onBack}
            style={{
              background: 'none', border: '1px solid var(--border)',
              color: 'var(--text-secondary)', cursor: 'pointer',
              padding: '4px 12px', borderRadius: 6, fontSize: '0.8rem',
            }}
          >
            ← Back
          </button>
          <h1>
            {experiment.emoji} {experiment.name}
            <span className="badge">{experiment.category}</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleReset}
            style={{
              background: 'var(--bg-tertiary)', border: 'none',
              color: 'var(--text-secondary)', cursor: 'pointer',
              padding: '6px 14px', borderRadius: 6, fontSize: '0.8rem',
            }}
          >
            🔄 Reset
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="lab-body">
        {/* Left Panel: Steps + Materials + Metrics */}
        <div className="left-panel">
          <StepsTracker
            steps={experiment.steps}
            currentStep={currentStep}
            completedSteps={completedSteps}
          />
          <MaterialsPalette
            materials={experiment.materials}
            onSelect={handleAddMaterial}
          />
          <MetricsPanel circuitState={circuitState} experimentId={experiment.id} labState={labState as unknown as Record<string, unknown>} />
          <ReactionsPanel reactions={experiment.reactions} circuitState={circuitState} experimentId={experiment.id} labState={labState as unknown as Record<string, unknown>} />
        </div>

        {/* Center: Lab Canvas */}
        <div className="center-panel">
          <LabCanvas
            ref={canvasHandleRef}
            labState={labState}
            circuitState={circuitState}
            experiment={experiment}
          />
        </div>

        {/* Right Panel: Chat */}
        <div className="right-panel">
          <ChatInterface
            messages={messages}
            onSend={handleSendMessage}
            isProcessing={isProcessing}
            experiment={experiment}
          />
        </div>
      </div>
    </div>
  );
}
