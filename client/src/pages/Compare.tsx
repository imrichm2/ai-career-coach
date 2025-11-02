import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Loader2, 
  TrendingUp, 
  DollarSign, 
  GraduationCap, 
  Clock,
  ArrowLeft,
  Trash2,
  Edit2,
  Check,
  X
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Compare() {
  const { user, isAuthenticated } = useAuth();
  const [selectedScenarios, setSelectedScenarios] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  // Fetch saved scenarios
  const { data: scenarios, isLoading, refetch } = trpc.career.listScenarios.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Fetch analyses for selected scenarios
  const analysesQueries = selectedScenarios.map(scenarioId => {
    const scenario = scenarios?.find(s => s.id === scenarioId);
    return trpc.career.getAnalysis.useQuery(
      { analysisId: scenario?.analysisId || 0 },
      { enabled: !!scenario?.analysisId }
    );
  });

  const deleteMutation = trpc.career.deleteScenario.useMutation({
    onSuccess: () => {
      toast.success("Scenario deleted");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const updateMutation = trpc.career.updateScenario.useMutation({
    onSuccess: () => {
      toast.success("Scenario updated");
      setEditingId(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleToggleScenario = (scenarioId: number) => {
    if (selectedScenarios.includes(scenarioId)) {
      setSelectedScenarios(selectedScenarios.filter(id => id !== scenarioId));
    } else {
      if (selectedScenarios.length >= 3) {
        toast.error("You can compare up to 3 scenarios at once");
        return;
      }
      setSelectedScenarios([...selectedScenarios, scenarioId]);
    }
  };

  const handleDelete = async (scenarioId: number) => {
    if (confirm("Are you sure you want to delete this scenario?")) {
      await deleteMutation.mutateAsync({ scenarioId });
      setSelectedScenarios(selectedScenarios.filter(id => id !== scenarioId));
    }
  };

  const handleStartEdit = (scenario: any) => {
    setEditingId(scenario.id);
    setEditName(scenario.scenarioName);
  };

  const handleSaveEdit = async (scenarioId: number) => {
    await updateMutation.mutateAsync({
      scenarioId,
      scenarioName: editName
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground mb-6">
            Please log in to save and compare career scenarios.
          </p>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <a href={getLoginUrl()}>Log In</a>
          </Button>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const analyses = analysesQueries.map(q => q.data).filter(Boolean);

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
      <main className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/upload">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Upload
              </Button>
            </Link>
            <h2 className="text-4xl font-bold mb-2">
              Compare <span className="text-primary italic">Scenarios</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Select up to 3 scenarios to compare side-by-side
            </p>
          </div>
        </div>

        {(!scenarios || scenarios.length === 0) && (
          <Card className="p-12 text-center bg-card">
            <h3 className="text-xl font-semibold mb-2">No Saved Scenarios</h3>
            <p className="text-muted-foreground mb-6">
              Upload a resume and save career analyses to compare different paths.
            </p>
            <Link href="/upload">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Upload Resume
              </Button>
            </Link>
          </Card>
        )}

        {scenarios && scenarios.length > 0 && (
          <div className="space-y-8">
            {/* Scenario Selection */}
            <Card className="p-6 bg-card">
              <h3 className="text-lg font-semibold mb-4">Your Saved Scenarios</h3>
              <div className="space-y-3">
                {scenarios.map((scenario) => (
                  <div
                    key={scenario.id}
                    className={`p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                      selectedScenarios.includes(scenario.id)
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1" onClick={() => handleToggleScenario(scenario.id)}>
                        {editingId === scenario.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="px-2 py-1 border border-border rounded"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSaveEdit(scenario.id);
                              }}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancelEdit();
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <p className="font-semibold">{scenario.scenarioName}</p>
                            <p className="text-sm text-muted-foreground">
                              Created {new Date(scenario.createdAt).toLocaleDateString()}
                            </p>
                          </>
                        )}
                      </div>
                      {editingId !== scenario.id && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEdit(scenario);
                            }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(scenario.id);
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Comparison Table */}
            {selectedScenarios.length > 0 && (
              <Card className="p-6 bg-card overflow-x-auto">
                <h3 className="text-lg font-semibold mb-4">Comparison</h3>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold">Metric</th>
                      {selectedScenarios.map((scenarioId) => {
                        const scenario = scenarios.find(s => s.id === scenarioId);
                        return (
                          <th key={scenarioId} className="text-left py-3 px-4 font-semibold">
                            {scenario?.scenarioName}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">Target Role</td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">{analysis?.targetRole || "N/A"}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">Industry</td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">{analysis?.targetIndustry || "N/A"}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-secondary" />
                          Growth Rate
                        </div>
                      </td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4 font-semibold text-secondary">
                          {analysis?.growthRate || "N/A"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-primary" />
                          Median Salary
                        </div>
                      </td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4 font-semibold text-primary">
                          {analysis?.medianSalary || "N/A"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-accent-foreground" />
                          Education Required
                        </div>
                      </td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">{analysis?.educationRequired || "N/A"}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">Education Cost</td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">{analysis?.educationCost || "N/A"}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          Duration
                        </div>
                      </td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">{analysis?.educationDuration || "N/A"}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium">Skills Gap Count</td>
                      {analyses.map((analysis, idx) => (
                        <td key={idx} className="py-3 px-4">
                          {analysis?.skillsGap ? JSON.parse(analysis.skillsGap as any).length : 0} skills
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </Card>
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
