import { DoctorCard } from "@/components/DoctorCard";

const featuredDoctors = [
  {
    id: "1",
    name: "Dr. Amira Hadžić",
    specialty: "Kardiolog",
    rating: 4.8,
    reviewCount: 124,
    location: "Sarajevo",
    nextAvailable: "Danas u 14:30",
    phone: "033/123-456",
    image: "",
    acceptsOnline: true,
  },
  {
    id: "2", 
    name: "Dr. Miloš Petrović",
    specialty: "Neurolog",
    rating: 4.9,
    reviewCount: 98,
    location: "Banja Luka", 
    nextAvailable: "Sutra u 09:00",
    phone: "051/234-567",
    image: "",
    acceptsOnline: true,
  },
  {
    id: "3",
    name: "Dr. Selma Begović", 
    specialty: "Pedijatr",
    rating: 4.7,
    reviewCount: 156,
    location: "Tuzla",
    nextAvailable: "Za 3 dana",
    phone: "035/345-678",
    image: "",
    acceptsOnline: false,
  },
];

export function FeaturedDoctors() {
  return (
    <section className="py-16 px-4 bg-muted/20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Izdvojeni doktori
          </h2>
          <p className="text-xl text-muted-foreground">
            Najcjenjeniji stručnjaci sa najvišim ocjenama pacijenata
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {featuredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}