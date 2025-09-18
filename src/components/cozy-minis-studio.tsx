'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  PlaceHolderImages,
  type ImagePlaceholder,
} from '@/lib/placeholder-images';
import { createMiniatureScene } from '@/app/actions';
import { getAvailableModels } from '@/app/models/actions';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import {
  UploadCloud,
  Sparkles,
  Download,
  Camera,
  ArrowRight,
  Mouse,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from './ui/label';

type Model = {
  id: string;
  name: string;
};

export default function CozyMinisStudio() {
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [selectedBackdrop, setSelectedBackdrop] =
    useState<ImagePlaceholder | null>(PlaceHolderImages[0]);
  const [customDescription, setCustomDescription] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');

  useEffect(() => {
    async function loadModels() {
      console.log('Component mounted. Loading models...');
      try {
        const fetchedModels = await getAvailableModels();
        console.log('Fetched models:', fetchedModels);
        setModels(fetchedModels);
        if (fetchedModels.length > 0) {
          const flashModel = fetchedModels.find(m => m.id.includes('gemini-1.5-flash'));
          const defaultModel = flashModel ? flashModel.id : fetchedModels[0].id;
          setSelectedModel(defaultModel);
          console.log('Default model set to:', defaultModel);
        }
      } catch (error) {
        console.error('Failed to fetch models:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load the available AI models.',
        });
      }
    }
    loadModels();
  }, [toast]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log(`File selected: ${file.name}, size: ${file.size} bytes`);
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedPhoto(e.target?.result as string);
        setGeneratedImage(null); // Reset on new photo
        console.log('Photo uploaded and processed.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateClick = async () => {
    if (!uploadedPhoto || !selectedBackdrop) {
      toast({
        variant: 'destructive',
        title: 'Missing Inputs',
        description: 'Please upload a photo and select a backdrop.',
      });
      return;
    }
    console.log('Starting image generation...');
    setIsLoading(true);
    setGeneratedImage(null);

    const result = await createMiniatureScene({
      photoDataUri: uploadedPhoto,
      backdropDescription: selectedBackdrop.description,
      customDescription: customDescription,
      model: selectedModel,
    });

    setIsLoading(false);
    if (result.success && result.image) {
      console.log('Image generation successful.');
      setGeneratedImage(result.image);
    } else {
      console.error('Image generation failed:', result.error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.error,
      });
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    console.log('Downloading generated image.');
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'cozy-mini.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Left Column: Controls */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">
            Create Your Miniature
          </CardTitle>
          <CardDescription>
            Upload a photo, pick a scene, and let the magic happen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Upload Your Photo</h3>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            <div
              className="relative aspect-video w-full border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors group"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadedPhoto ? (
                <Image
                  src={uploadedPhoto}
                  alt="Uploaded photo"
                  fill
                  className="object-contain rounded-md"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <UploadCloud className="size-8" />
                  <p>Click to upload a photo</p>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Select a Backdrop</h3>
            <Carousel
              opts={{
                align: 'start',
              }}
              className="w-full"
            >
              <CarouselContent>
                {PlaceHolderImages.map((backdrop) => (
                  <CarouselItem
                    key={backdrop.id}
                    className="sm:basis-1/2 md:basis-1/3"
                  >
                    <div className="p-1">
                      <Card
                        className={cn(
                          'cursor-pointer transition-all hover:shadow-md',
                          selectedBackdrop?.id === backdrop.id
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-card'
                            : 'ring-0'
                        )}
                        onClick={() => setSelectedBackdrop(backdrop)}
                      >
                        <CardContent className="p-0">
                          <Image
                            src={backdrop.imageUrl}
                            alt={backdrop.description}
                            width={600}
                            height={400}
                            data-ai-hint={backdrop.imageHint}
                            className="aspect-video object-cover rounded-t-lg"
                          />
                          <p className="text-xs text-muted-foreground p-2 h-14 overflow-hidden">
                            {backdrop.description}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="ml-12" />
              <CarouselNext className="mr-12" />
            </Carousel>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Describe the scene (optional)</h3>
            <Textarea
              placeholder="e.g. 'A whimsical scene with a tiny mouse reading a book.'"
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
            />
          </div>
           <div className="space-y-2">
            <Label htmlFor="model-select" className='font-semibold'>4. Select a Model</Label>
            <Select value={selectedModel} onValueChange={setSelectedModel} disabled={models.length === 0}>
              <SelectTrigger id="model-select">
                <SelectValue placeholder={models.length > 0 ? "Select a model" : "Loading models..."} />
              </SelectTrigger>
              <SelectContent>
                {models.length > 0 ? models.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name}
                  </SelectItem>
                )) : <SelectItem value="loading" disabled>Loading...</SelectItem>}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerateClick}
            disabled={isLoading || !uploadedPhoto || !selectedBackdrop}
            size="lg"
            className="w-full text-lg"
          >
            {isLoading ? (
              'Creating Magic...'
            ) : (
              <>
                <Sparkles className="mr-2" />
                Generate Miniature
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Right Column: Display */}
      <Card className="shadow-lg sticky top-8">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">
            Your Cozy Scene
          </CardTitle>
        </CardHeader>
        <CardContent className="aspect-video w-full flex items-center justify-center bg-muted/30 rounded-lg">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4 w-full">
              <Skeleton className="h-full w-full aspect-video" />
              <p className="text-muted-foreground animate-pulse">
                Placing you in a cozy new home...
              </p>
            </div>
          ) : generatedImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={generatedImage}
              alt="Generated miniature scene"
              className="object-contain rounded-md w-full h-full"
            />
          ) : uploadedPhoto ? (
            <div className="flex items-center gap-4 text-muted-foreground">
                <div className="relative aspect-square w-32 rounded-full overflow-hidden border-2 border-dashed">
                    <Image src={uploadedPhoto} alt="Original photo" fill className="object-cover" />
                </div>
                <ArrowRight className="size-8 shrink-0" />
                <div className="relative aspect-square w-32 rounded-full overflow-hidden border-2 border-dashed flex items-center justify-center bg-muted/50">
                    <Mouse className="size-12 opacity-50"/>
                </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Camera className="size-12" />
              <p>Your creation will appear here</p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleDownload}
            disabled={!generatedImage || isLoading}
            className="w-full"
            variant="secondary"
          >
            <Download className="mr-2" />
            Download Image
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
