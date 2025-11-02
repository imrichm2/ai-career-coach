import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Loader2, 
  TrendingUp, 
  DollarSign, 
  GraduationCap, 
  Clock,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Analyze() {
  const [, params] = useRoute("/analyze/:resumeId");
  const [, setLocation] = useLocation();
  const resumeId = params?.resumeId ? parseInt(params.resumeId) : null;
  const [analysisId, setAnalysisId] = useState<number | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const { isAuthenticated } = useAuth();

  // Fetch resume data
  const { data: resume, isLoading: resumeLoading } = trpc.career.getResume.useQuery(
    { resumeId: resumeId! },
    { enabled: !!resumeId }
  );

  // Analyze career mutation
  const analyzeMutation = trpc.career.analyzeCareer.useMutation({
    onSuccess: (data) => {
      setAnalysisId(data.analysisId);
      toast.success("Career analysis complete!");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  // Fetch analysis data
  const { data: analysisData } = trpc.career.getAnalysis.useQuery(
    { analysisId: analysisId! },
    { enabled: !!analysisId }
  );

  const handleAnalyze = async () => {
    if (!resumeId) return;
    await analyzeMutation.mutateAsync({ resumeId });
  };

  const handleRewriteResume = () => {
    if (analysisId) {
      setLocation(`/rewrite/${analysisId}`);
    }
  };

  const saveScenarioMutation = trpc.career.saveScenario.useMutation({
    onSuccess: () => {
      toast.success("Scenario saved! You can compare it with others.");
      setShowSaveDialog(false);
      setScenarioName("");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleSaveScenario = async () => {
    if (!scenarioName.trim()) {
      toast.error("Please enter a scenario name");
      return;
    }
    if (!analysisId) return;
    
    await saveScenarioMutation.mutateAsync({
      analysisId,
      scenarioName: scenarioName.trim()
    });
  };

  if (resumeLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Resume not found</p>
      </div>
    );
  }

  const analysis = analysisData;
  const parsed = resume.parsedContent;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <span className="text-foreground">adjacent</span>
            <span className="text-primary italic">.</span>
          </h1>
          <div className="flex gap-3">
            <Button variant="outline" className="border-accent text-accent-foreground">
              the approach
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              let's talk
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16 max-w-6xl">
        {/* Resume Summary */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Your Career <span className="text-primary italic">Assessment</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-6">
            Based on your resume: <span className="font-medium text-foreground">{resume.originalFileName}</span>
          </p>

          {parsed && (
            <Card className="p-6 bg-card">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Contact Information</h3>
                  <p className="text-sm text-muted-foreground">{parsed.contactInfo.name}</p>
                  <p className="text-sm text-muted-foreground">{parsed.contactInfo.email}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Professional Summary</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">{parsed.summary}</p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Analysis Button or Results */}
        {!analysis && !analyzeMutation.isPending && (
          <div className="text-center mb-12">
            <Button
              size="lg"
              onClick={handleAnalyze}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
            >
              Analyze Career Path
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {analyzeMutation.isPending && (
          <Card className="p-12 text-center bg-card mb-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Analyzing Your Career Path</h3>
            <p className="text-muted-foreground">
              Our AI is analyzing your experience and identifying the best adjacent career moves...
            </p>
            <p className="text-sm text-muted-foreground mt-2">(This takes 10-15 seconds)</p>
          </Card>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-8">
            {/* Career Transition Overview */}
            <Card className="p-8 bg-card border-2 border-primary/20">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">Your Next <span className="text-primary italic">Adjacent</span> Move</h3>
                  <p className="text-muted-foreground">
                    Based on your experience, here's the optimal career transition to a Future Ready industry
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Current Role</p>
                  <p className="text-lg font-semibold">{analysis.currentRole || "Your current position"}</p>
                  <p className="text-sm text-muted-foreground mt-1">{analysis.currentIndustry}</p>
                </div>
                <div className="p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                  <p className="text-sm text-muted-foreground mb-1">Target Role</p>
                  <p className="text-lg font-semibold text-primary">{analysis.targetRole}</p>
                  <p className="text-sm text-muted-foreground mt-1">{analysis.targetIndustry}</p>
                </div>
              </div>

              {analysis.transitionPath?.rationale && (
                <div className="p-4 bg-background rounded-lg">
                  <h4 className="font-semibold mb-2">Why This Transition Makes Sense</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {analysis.transitionPath.rationale}
                  </p>
                </div>
              )}
            </Card>

            {/* Market Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 bg-card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                  </div>
                  <h3 className="text-lg font-semibold">Growth Rate</h3>
                </div>
                <p className="text-3xl font-bold text-secondary">{analysis.growthRate || "N/A"}</p>
                <p className="text-sm text-muted-foreground mt-2">Projected job growth through 2030</p>
              </Card>

              <Card className="p-6 bg-card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Median Salary</h3>
                </div>
                <p className="text-3xl font-bold text-primary">{analysis.medianSalary || "N/A"}</p>
                <p className="text-sm text-muted-foreground mt-2">Annual median salary for this role</p>
              </Card>
            </div>

            {/* Skills Gap */}
            <Card className="p-8 bg-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-accent-foreground" />
                </div>
                <h3 className="text-xl font-semibold">Skills You Need to Develop</h3>
              </div>

              <div className="space-y-4">
                {analysis.skillsGap && analysis.skillsGap.length > 0 ? (
                  analysis.skillsGap.map((skill: any, index: number) => (
                    <div key={index} className="p-4 bg-background rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{skill.skill}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          skill.importance === "High" 
                            ? "bg-primary/10 text-primary" 
                            : skill.importance === "Medium"
                            ? "bg-accent/20 text-accent-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {skill.importance} Priority
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{skill.acquisitionMethod}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No specific skills gap identified</p>
                )}
              </div>
            </Card>

            {/* Educational Investment */}
            <Card className="p-8 bg-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Educational Investment</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Required Education</p>
                  <p className="text-lg font-semibold">{analysis.educationRequired || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Estimated Cost</p>
                  <p className="text-lg font-semibold text-primary">{analysis.educationCost || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Duration</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <p className="text-lg font-semibold">{analysis.educationDuration || "N/A"}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* CTA for Resume Rewrite and Save Scenario */}
            <div className="text-center pt-8 space-y-4">
              <div className="flex gap-4 justify-center flex-wrap">
                <Button
                  size="lg"
                  onClick={handleRewriteResume}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
                >
                  Generate Tailored Resume
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                
                {isAuthenticated ? (
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => setShowSaveDialog(true)}
                    className="border-primary text-primary hover:bg-primary/10 px-8"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Save Scenario
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="border-primary text-primary hover:bg-primary/10 px-8"
                  >
                    <a href={getLoginUrl()}>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Login to Save
                    </a>
                  </Button>
                )}
              </div>
              
              {isAuthenticated && (
                <Link href="/compare">
                  <Button variant="ghost" size="sm">
                    View Saved Scenarios →
                  </Button>
                </Link>
              )}
              
              <p className="text-sm text-muted-foreground">
                Save this analysis to compare with other career paths
              </p>
            </div>

            {/* Save Scenario Dialog */}
            {showSaveDialog && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowSaveDialog(false)}>
                <Card className="p-8 max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-xl font-semibold mb-4">Save Career Scenario</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Give this career path a name so you can compare it with others later.
                  </p>
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="e.g., AI Engineer Path"
                    className="w-full px-4 py-2 border border-border rounded-lg mb-4"
                    autoFocus
                  />
                  <div className="flex gap-3 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowSaveDialog(false);
                        setScenarioName("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveScenario}
                      disabled={saveScenarioMutation.isPending}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      {saveScenarioMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Scenario"
                      )}
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold mb-2 text-foreground">adjacent.</h3>
              <p className="text-sm text-muted-foreground">
                Career transitions for the thoughtful professional.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-foreground">Explore</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>The approach</li>
                <li>Case studies</li>
                <li>Resources</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-foreground">Connect</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>Our story</li>
                <li>Field notes</li>
                <li>Community</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
