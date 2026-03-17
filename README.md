# Haptic Feedback Simulator

A web-based tool to simulate, visualize, and generate haptic feedback patterns. This project uses the Web Audio API to procedurally generate synchronized sound profiles and integrates Google's Gemini AI to dynamically generate custom haptic patterns from natural language descriptions.

## Features

- **Real-Time Visualizer**: Watch haptic patterns play out with synchronized bar graphs and dynamic glow effects.
- **Procedural Audio Engine**: Uses the Web Audio API to synthesize realistic sounds (Engine Rumble, Brake Squeal, Collision Impacts, and Pulses) perfectly synced to the haptic intensity.
- **Predefined Events**: Test out a library of built-in patterns including Engine Idle, Hard Braking, Collision, Heartbeat, Rapid Fire, Power Up, Heavy Footsteps, and Warning Alarm.
- **Custom Event Creator**: Manually define your own haptic events by specifying duration and selecting from mathematical curves (Sharp Impact, Low Rumble, Pulse, Linear Fade).
- **AI Pattern Generator**: Describe any event (e.g., "A spaceship taking off" or "A laser blaster firing"), and the Gemini AI will generate a realistic haptic pattern and assign the best matching sound profile.
- **Real-Time Modifiers**: Adjust the **Intensity** (Amplitude) and **Playback Speed** on the fly without interrupting the simulation.
- **Device Vibration**: If supported by your device/browser (e.g., Android Chrome), it will trigger actual physical device vibrations.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Animations**: Motion (Framer Motion)
- **Icons**: Lucide React
- **Audio**: Native Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`)
- **AI Integration**: `@google/genai` (Gemini 3.1 Flash Preview)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Google Gemini API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository** (or download and extract the ZIP):
   ```bash
   git clone <your-repo-url>
   cd haptic-simulator
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Duplicate the `.env.example` file and rename it to `.env`. Open it and add your Gemini API key:
   ```env
   GEMINI_API_KEY="your_actual_api_key_here"
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open in your browser**:
   Navigate to the local URL provided in your terminal (usually `http://localhost:5173` or `http://localhost:3000`).

## Usage

- **Select an Event**: Click any of the predefined or custom events to start the simulation.
- **Adjust Controls**: While an event is playing, drag the Intensity or Speed sliders to see and hear the changes in real-time.
- **Generate with AI**: Scroll down to the "AI Pattern Generator", type a description like "A heavy boulder rolling down a hill", and click Generate. The new pattern will be added to your Custom Events list.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
