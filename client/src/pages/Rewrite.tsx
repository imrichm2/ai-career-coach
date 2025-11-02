import { useState } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Download, FileText, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function Rewrite() {
  const [, params] = useRoute("/rewrite/:analysisId");
  const analysisId = params?.analysisId ? parseInt(params.analysisId) : null;
  const [hasGenerated, setHasGenerated] = useState(false);

  // Fetch analysis data
  const { data: analysis } = trpc.career.getAnalysis.useQuery(
    { analysisId: analysisId! },
    { enabled: !!analysisId }
  );

  // Check if resume already exists
  const { data: existingResume, isLoading: checkingExisting } = trpc.career.getRewrittenResume.useQuery(
    { analysisId: analysisId! },
    { enabled: !!analysisId }
  );

  // Generate rewritten resume mutation
  const rewriteMutation = trpc.career.rewriteResume.useMutation({
    onSuccess: () => {
      setHasGenerated(true);
      toast.success("Resume generated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleGenerate = async () => {
    if (!analysisId) return;
    await rewriteMutation.mutateAsync({ analysisId });
  };

  const handleDownload = () => {
    if (!existingResume?.content) return;

    const blob = new Blob([existingResume.content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume-${existingResume.targetRole.replace(/\s+/g, "-").toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Resume downloaded!");
  };

  if (checkingExisting) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const resumeContent = existingResume?.content;
  const showGenerate = !resumeContent && !rewriteMutation.isPending && !hasGenerated;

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
      <main className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Your Tailored <span className="text-primary italic">Resume</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Optimized for: <span className="font-medium text-foreground">{analysis?.targetRole}</span>
          </p>
        </div>

        {/* Generate Button */}
        {showGenerate && (
          <Card className="p-12 text-center bg-card mb-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-2xl font-semibold mb-4">Ready to Generate Your Resume?</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our AI will rewrite your resume to highlight the skills and experience most relevant to your target role in {analysis?.targetIndustry}.
            </p>
            <Button
              size="lg"
              onClick={handleGenerate}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate Resume
            </Button>
          </Card>
        )}

        {/* Loading State */}
        {rewriteMutation.isPending && (
          <Card className="p-12 text-center bg-card mb-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Crafting Your Resume</h3>
            <p className="text-muted-foreground">
              Our AI is rewriting your resume to emphasize your transferable skills and align with your target role...
            </p>
            <p className="text-sm text-muted-foreground mt-2">(This takes 8-12 seconds)</p>
          </Card>
        )}

        {/* Resume Content */}
        {resumeContent && (
          <div className="space-y-6">
            <Card className="p-6 bg-card border-2 border-primary/20">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Resume Ready!</h3>
                    <p className="text-sm text-muted-foreground">
                      Tailored for {existingResume?.targetRole}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleDownload}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </Card>

            <Card className="p-8 bg-card">
              <div className="prose prose-sm max-w-none">
                <Streamdown>{resumeContent}</Streamdown>
              </div>
            </Card>

            <div className="text-center pt-6">
              <Button
                onClick={handleDownload}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Resume
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Resume is in Markdown format. You can convert it to PDF or Word using online tools.
              </p>
            </div>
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
