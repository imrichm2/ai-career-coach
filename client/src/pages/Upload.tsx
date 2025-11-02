import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, Upload as UploadIcon, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Upload() {
  const [, setLocation] = useLocation();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.career.uploadResume.useMutation({
    onSuccess: (data) => {
      toast.success("Resume uploaded successfully!");
      // Navigate to analysis page with resumeId
      setLocation(`/analyze/${data.resumeId}`);
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    // Validate file type
    const allowedTypes = ["application/pdf", "text/plain"];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error("Invalid file type. Please upload PDF or TXT files only.");
      return;
    }

    // Validate file size (5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5MB limit.");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result?.toString().split(',')[1];
      
      if (!base64Data) {
        toast.error("Failed to read file");
        return;
      }

      await uploadMutation.mutateAsync({
        fileName: file.name,
        fileData: base64Data,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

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
      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-4">
            AI Risk Assessment
          </h2>
          <p className="text-xl text-muted-foreground">
            Discover how AI is impacting your role and get personalized insights on future-proofing your career.
          </p>
        </div>

        <Card className="p-8 bg-card border-border">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <UploadIcon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Upload Your Resume</h3>
              <p className="text-muted-foreground text-sm">
                Upload your resume to get a personalized AI risk assessment. We support PDF, DOC, DOCX, and TXT files.
              </p>
            </div>
          </div>

          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-primary/40 bg-card"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="w-8 h-8 text-primary" />
              </div>

              {file ? (
                <div className="space-y-2">
                  <p className="text-lg font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <>
                  <p className="text-lg font-medium text-foreground">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PDF, DOC, DOCX, or TXT (max 5MB)
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Upload Button */}
          {file && (
            <div className="mt-6 flex justify-center">
              <Button
                size="lg"
                onClick={handleUpload}
                disabled={uploadMutation.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Resume (5-10s)...
                  </>
                ) : (
                  <>
                    <UploadIcon className="w-4 h-4 mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>

        {/* Info Section */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            Your resume is processed securely and used only to generate your personalized career assessment.
          </p>
        </div>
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
