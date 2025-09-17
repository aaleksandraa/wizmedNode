import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative bg-gradient-hero text-white py-20 px-4 overflow-hidden">
      <div className="absolute inset-0 bg-black/10"></div>
      <div className="relative max-w-6xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Pronađite pravog doktora za vas
        </h1>
        <p className="text-xl md:text-2xl mb-8 opacity-90">
          Rezervišite termine kod najboljih doktora u Bosni i Hercegovini
        </p>
        
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-strong max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  placeholder="Unesite simptom, stanje ili specijalizaciju..."
                  className="pl-10 h-12 text-foreground border-0 bg-background/50"
                />
              </div>
            </div>
            
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5 z-10" />
              <Select>
                <SelectTrigger className="pl-10 h-12 border-0 bg-background/50">
                  <SelectValue placeholder="Lokacija" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sarajevo">Sarajevo</SelectItem>
                  <SelectItem value="banja-luka">Banja Luka</SelectItem>
                  <SelectItem value="tuzla">Tuzla</SelectItem>
                  <SelectItem value="zenica">Zenica</SelectItem>
                  <SelectItem value="mostar">Mostar</SelectItem>
                  <SelectItem value="bijeljina">Bijeljina</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button variant="medical" size="lg" className="h-12 text-lg font-semibold">
              Pretražite
            </Button>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <p className="opacity-75">
            Preko 500+ doktora • 50+ specijalnosti • Brze rezervacije
          </p>
        </div>
      </div>
    </section>
  );
}