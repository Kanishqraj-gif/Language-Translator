import { useState } from 'react'
import { LanguageSelector } from './components/LanguageSelector'
import { Button } from './components/ui/button'
import { Textarea } from './components/ui/textarea'
import { Card } from './components/ui/card'
import { ArrowLeftRight, Loader2, Volume2, Copy, Trash2 } from 'lucide-react'
import { blink } from './blink/client'
import { useToast } from './hooks/use-toast'
import { Toaster } from './components/ui/toaster'

interface Translation {
  id: string
  sourceText: string
  translatedText: string
  sourceLang: string
  targetLang: string
  timestamp: string
}

function App() {
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [sourceLang, setSourceLang] = useState('en')
  const [targetLang, setTargetLang] = useState('es')
  const [isTranslating, setIsTranslating] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const { toast } = useToast()

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter text to translate',
        variant: 'destructive',
      })
      return
    }

    setIsTranslating(true)
    try {
      const { text } = await blink.ai.generateText({
        prompt: `Translate the following text from ${sourceLang} to ${targetLang}. Only provide the translation, no explanations:\n\n${sourceText}`,
      })
      
      setTranslatedText(text)
      
      toast({
        title: 'Success',
        description: 'Translation completed!',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Translation failed. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsTranslating(false)
    }
  }

  const handleSwapLanguages = () => {
    const tempLang = sourceLang
    setSourceLang(targetLang)
    setTargetLang(tempLang)
    
    const tempText = sourceText
    setSourceText(translatedText)
    setTranslatedText(tempText)
  }

  const handleSpeak = async () => {
    if (!translatedText.trim()) {
      toast({
        title: 'Error',
        description: 'No translated text to speak',
        variant: 'destructive',
      })
      return
    }

    setIsSpeaking(true)
    try {
      const { url } = await blink.ai.generateSpeech({
        text: translatedText,
        voice: 'alloy',
      })
      
      const audio = new Audio(url)
      audio.onended = () => setIsSpeaking(false)
      audio.onerror = () => {
        setIsSpeaking(false)
        toast({
          title: 'Error',
          description: 'Failed to play audio',
          variant: 'destructive',
        })
      }
      await audio.play()
    } catch (error) {
      setIsSpeaking(false)
      toast({
        title: 'Error',
        description: 'Text-to-speech failed. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const handleCopy = () => {
    if (translatedText) {
      navigator.clipboard.writeText(translatedText)
      toast({
        title: 'Copied!',
        description: 'Translation copied to clipboard',
      })
    }
  }

  const handleClear = () => {
    setSourceText('')
    setTranslatedText('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <Toaster />
      
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                KanishqAI
              </h1>
              <p className="text-sm text-muted-foreground">
                Translate 60+ languages instantly
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Card className="p-6 shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          {/* Language Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-4 mb-6">
            <LanguageSelector
              value={sourceLang}
              onChange={setSourceLang}
              label="From"
            />
            
            <div className="flex items-center justify-center">
              <Button
                variant="outline"
                size="icon"
                onClick={handleSwapLanguages}
                className="h-12 w-12 rounded-full hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ArrowLeftRight className="h-5 w-5" />
              </Button>
            </div>
            
            <LanguageSelector
              value={targetLang}
              onChange={setTargetLang}
              label="To"
            />
          </div>

          {/* Translation Areas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Source Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-muted-foreground">
                  Source Text
                </label>
                <span className="text-xs text-muted-foreground">
                  {sourceText.length} / 5000
                </span>
              </div>
              <Textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value.slice(0, 5000))}
                placeholder="Enter text to translate..."
                className="min-h-[300px] resize-none text-base"
              />
            </div>

            {/* Translated Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-muted-foreground">
                  Translation
                </label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleCopy}
                    disabled={!translatedText}
                    className="h-8 w-8"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleSpeak}
                    disabled={!translatedText || isSpeaking}
                    className="h-8 w-8"
                  >
                    {isSpeaking ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="min-h-[300px] p-3 rounded-md border bg-muted/30 text-base">
                {translatedText || (
                  <span className="text-muted-foreground italic">
                    Translation will appear here...
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleTranslate}
              disabled={isTranslating || !sourceText.trim()}
              className="flex-1 h-12 text-base font-semibold bg-[#606470] hover:bg-[#323643]"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Translating...
                </>
              ) : (
                'Translate'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={!sourceText && !translatedText}
              className="h-12 px-6"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card className="p-6 text-center border-0 bg-white/80 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🌍</span>
            </div>
            <h3 className="font-semibold mb-2">60+ Languages</h3>
            <p className="text-sm text-muted-foreground">
              Support for all major world languages
            </p>
          </Card>

          <Card className="p-6 text-center border-0 bg-white/80 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h3 className="font-semibold mb-2">Instant Translation</h3>
            <p className="text-sm text-muted-foreground">
              Powered by advanced AI for accurate results
            </p>
          </Card>

          <Card className="p-6 text-center border-0 bg-white/80 backdrop-blur-sm">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔊</span>
            </div>
            <h3 className="font-semibold mb-2">Text-to-Speech</h3>
            <p className="text-sm text-muted-foreground">
              Listen to translations in natural voice
            </p>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default App
