import { Card } from "@/components/ui/card";
import { Heart, Brain, Eye, Bone, Baby, Stethoscope, Pill, Activity } from "lucide-react";

const specialties = [
  { name: "Kardiologija", icon: Heart, color: "bg-red-500", count: 45 },
  { name: "Neurologija", icon: Brain, color: "bg-purple-500", count: 32 },
  { name: "Oftalmologija", icon: Eye, color: "bg-blue-500", count: 28 },
  { name: "Ortopedija", icon: Bone, color: "bg-orange-500", count: 38 },
  { name: "Pedijatrija", icon: Baby, color: "bg-pink-500", count: 52 },
  { name: "Opća medicina", icon: Stethoscope, color: "bg-green-500", count: 68 },
  { name: "Farmacija", icon: Pill, color: "bg-indigo-500", count: 25 },
  { name: "Urgentna medicina", icon: Activity, color: "bg-red-600", count: 18 },
];

export function SpecialtiesSection() {
  return (
    <section className="py-16 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Medicinske specijalnosti
          </h2>
          <p className="text-xl text-muted-foreground">
            Pronađite stručnjaka za vaše zdravstvene potrebe
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {specialties.map((specialty) => (
            <Card 
              key={specialty.name} 
              className="p-6 text-center hover:shadow-medium transition-all duration-300 cursor-pointer group bg-gradient-card"
            >
              <div className={`${specialty.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                <specialty.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold mb-2 text-foreground">{specialty.name}</h3>
              <p className="text-sm text-muted-foreground">{specialty.count} doktora</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}