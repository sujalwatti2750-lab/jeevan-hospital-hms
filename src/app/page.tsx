import Header from '@/components/Header'
import HeroSection from '@/components/HeroSection'
import DepartmentsGrid from '@/components/DepartmentsGrid'
import AppointmentSection from '@/components/AppointmentSection'
import DoctorsSection from '@/components/DoctorsSection'
import GallerySection from '@/components/GallerySection'
import ServicesSection from '@/components/ServicesSection'
import NetworkSection from '@/components/NetworkSection'
import AppBand from '@/components/AppBand'
import CallbackRequest from '@/components/CallbackRequest'
import LocationCard from '@/components/LocationCard'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen">
      <Header />
      <HeroSection />
      <DepartmentsGrid />
      <DoctorsSection />
      <AppointmentSection />
      <GallerySection />
      <ServicesSection />
      <NetworkSection />
      <AppBand />
      <CallbackRequest />
      <LocationCard />
      <Footer />
    </main>
  )
}