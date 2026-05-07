import { useState } from "react";
import { useUpdateChannel } from "@workspace/api-client-react";
import { LogoWordmark } from "@/components/Logo";

interface Props {
  onComplete: () => void;
}

const NICHES = ["Gaming","Tech","Lifestyle","Education","Finance","Fitness","Food","Travel","Beauty","Music","Comedy","Vlog","DIY","Business","Other"];
const FREQS = ["Daily","3–4x/week","1–2x/week","Bi-weekly","Monthly"];
const SUBS = ["Just starting","Under 1K","1K–10K","10K–100K","100K–500K","500K–1M","1M+"];

export default function Onboarding({ onComplete }: Props) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [subs, setSubs] = useState("");
  const [freq, setFreq] = useState("");
  const updateChannel = useUpdateChannel();

  async function handleFinish() {
    await updateChannel.mutateAsync({ data: { name, niche, subs, freq } });
    onComplete();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <LogoWordmark iconSize={40} />
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1,2].map(s => (
            <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${s <= step ? "gradient-bg" : "bg-muted"}`} />
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Tell us about your channel</h2>
              <p className="text-muted-foreground mt-1">We'll personalise your AI tools just for you.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Channel Name</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. TechWithAlex"
                  className="w-full bg-card border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Content Niche</label>
                <div className="grid grid-cols-3 gap-2">
                  {NICHES.map(n => (
                    <button
                      key={n}
                      onClick={() => setNiche(n)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${niche === n ? "gradient-bg text-white glow-sm" : "bg-card border border-card-border text-muted-foreground hover:border-primary hover:text-foreground"}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!name.trim() || !niche}
              className="w-full gradient-bg text-white font-bold py-3.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continue →
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Almost there!</h2>
              <p className="text-muted-foreground mt-1">A little more to set up your profile.</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Subscriber Count</label>
                <div className="grid grid-cols-2 gap-2">
                  {SUBS.map(s => (
                    <button
                      key={s}
                      onClick={() => setSubs(s)}
                      className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all text-left ${subs === s ? "gradient-bg text-white glow-sm" : "bg-card border border-card-border text-muted-foreground hover:border-primary hover:text-foreground"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Upload Frequency</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {FREQS.map(f => (
                    <button
                      key={f}
                      onClick={() => setFreq(f)}
                      className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${freq === f ? "gradient-bg text-white glow-sm" : "bg-card border border-card-border text-muted-foreground hover:border-primary hover:text-foreground"}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-card border border-card-border text-foreground font-semibold py-3.5 rounded-xl hover:border-primary transition-all"
              >
                ← Back
              </button>
              <button
                onClick={handleFinish}
                disabled={!subs || !freq || updateChannel.isPending}
                className="flex-[2] gradient-bg text-white font-bold py-3.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {updateChannel.isPending ? "Setting up…" : "Launch Creator Studio 🚀"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
