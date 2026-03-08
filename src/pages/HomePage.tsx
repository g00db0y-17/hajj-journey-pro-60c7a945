import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Shield, Users, Clock, CheckCircle, ChevronRight, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import heroImageDefault from '@/assets/hero-hajj.jpg';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.6 } }),
};

const features = [
  { icon: Shield, title: 'Licensed & Trusted', desc: 'Government-approved Hajj operator with decades of experience.' },
  { icon: Users, title: 'Expert Guidance', desc: 'Experienced scholars guide you through every ritual with care.' },
  { icon: Clock, title: 'Hassle-Free Process', desc: 'We handle visa, transport, accommodation — everything for you.' },
  { icon: Star, title: 'Premium Service', desc: 'From economy to VIP, we ensure comfort at every level.' },
];

const testimonials = [
  { name: 'Ahmed Khan', text: 'The best Hajj experience I could have asked for. Every detail was taken care of professionally.', rating: 5 },
  { name: 'Fatima Al-Sayed', text: 'Truly blessed journey. The scholars were knowledgeable and the service was exceptional.', rating: 5 },
  { name: 'Omar Rashid', text: 'We chose the Premium package and it exceeded all our expectations. Highly recommended.', rating: 5 },
];

export default function HomePage() {
  const { packages, settings } = useApp();
  const featuredPackages = packages.filter(p => p.featured).length > 0
    ? packages.filter(p => p.featured)
    : packages.slice(0, 3);

  const heroSlides = settings.heroSlides && settings.heroSlides.length > 0 ? settings.heroSlides : [heroImageDefault];
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentSlide}
            src={heroSlides[currentSlide]}
            alt="Holy Kaaba during Hajj"
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        </AnimatePresence>
        <div className="hero-overlay absolute inset-0" />
        <div className="relative z-10 container text-center text-primary-foreground">
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-secondary font-display text-lg md:text-xl mb-4"
          >
            بسم الله الرحمن الرحيم
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
          >
            Your Sacred Journey<br />
            <span className="text-gold-gradient">Begins Here</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-primary-foreground/80 text-lg md:text-xl max-w-2xl mx-auto mb-8"
          >
            Experience a blessed and comfortable Hajj with {settings.agencyName}. Professional guidance, premium services, and a journey you'll cherish forever.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/packages">
              <Button variant="hero" size="xl">View Hajj Packages</Button>
            </Link>
            <Link to="/contact">
              <Button size="xl" className="bg-transparent border-2 border-secondary text-secondary font-semibold hover:bg-secondary hover:text-foreground transition-all">
                Contact Us
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto">
            <div className="islamic-divider">
              <span className="text-secondary text-2xl">✦</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
              Welcome to {settings.agencyName}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              For over 20 years, we have been helping Muslims fulfill their sacred obligation of Hajj. Our dedicated team ensures every pilgrim receives the highest level of care, comfort, and spiritual guidance throughout their blessed journey.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Hajj Packages
            </h2>
            <p className="text-muted-foreground text-lg">Choose the perfect package for your blessed journey</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPackages.map((pkg, i) => (
              <motion.div
                key={pkg.id}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="bg-card rounded-lg border overflow-hidden hover:shadow-xl transition-shadow group"
              >
                <div className="green-gradient p-6 text-primary-foreground">
                  <h3 className="font-display text-xl font-bold mb-1">{pkg.name}</h3>
                  <p className="text-primary-foreground/70 text-sm">{pkg.duration}</p>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-foreground">${pkg.price.toLocaleString()}</span>
                    <span className="text-muted-foreground text-sm ml-1">/ person</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {pkg.facilities.slice(0, 5).map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4 text-secondary flex-shrink-0" /> {f}
                      </li>
                    ))}
                    {pkg.facilities.length > 5 && (
                      <li className="text-sm text-secondary font-medium">+{pkg.facilities.length - 5} more</li>
                    )}
                  </ul>
                  <Link to={`/packages/${pkg.id}`}>
                    <Button variant="gold" className="w-full">
                      View Details <ChevronRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/packages">
              <Button variant="outline" size="lg">View All Packages</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">Why Choose Us</h2>
            <p className="text-muted-foreground text-lg">Trusted by thousands of pilgrims worldwide</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center p-6"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent flex items-center justify-center">
                  <f.icon className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2 text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 green-gradient text-primary-foreground">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Pilgrim Testimonials</h2>
            <p className="text-primary-foreground/70 text-lg">Hear from those who journeyed with us</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="bg-primary-foreground/5 backdrop-blur-sm rounded-lg p-6 border border-primary-foreground/10"
              >
                <Quote className="h-8 w-8 text-secondary mb-4" />
                <p className="text-primary-foreground/80 mb-4 leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-secondary text-secondary" />
                    ))}
                  </div>
                  <span className="font-semibold text-sm">{t.name}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-accent/50">
        <div className="container text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">Ready for Your Sacred Journey?</h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Secure your spot for the upcoming Hajj season. Limited packages available.
          </p>
          <Link to="/packages">
            <Button variant="hero" size="xl">Book Your Hajj Package</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
