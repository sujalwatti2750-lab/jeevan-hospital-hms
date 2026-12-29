import Header from '@/components/Header'
import AnnouncementTicker from '@/components/AnnouncementTicker'
import PCPNDTBanner from '@/components/PCPNDTBanner'
import HeroSection from '@/components/HeroSection'
import DepartmentsGrid from '@/components/DepartmentsGrid'
import DoctorsSection from '@/components/DoctorsSection'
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
      <AnnouncementTicker />
      <PCPNDTBanner />
      <HeroSection />
      <DepartmentsGrid />
      <DoctorsSection />
      <ServicesSection />
      <NetworkSection />
      <AppBand />
      <CallbackRequest />
      <LocationCard />
      <Footer />
    </main>
  )
}
