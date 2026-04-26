import { Greeting } from '@/components/Greeting';
import { Timer } from '@/components/Timer';
import { Tasks } from '@/components/Tasks';
import { StatsWidgets } from '@/components/StatsWidgets';

export default function Home() {
  return (
    <main className="min-h-[100dvh] p-4 sm:p-6 md:p-12 lg:p-16 flex flex-col font-sans">
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 flex-1">
        <header className="mt-2">
          <Greeting />
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 lg:grid-rows-6 gap-4 sm:gap-5 lg:gap-6 flex-1">
          <div className="lg:col-span-2 lg:row-span-4 w-full h-[460px] sm:h-[500px] lg:h-full flex flex-col relative">
            <Timer />
          </div>
          <div className="lg:col-span-2 lg:row-span-6 w-full min-h-[400px] h-[500px] lg:h-full relative">
            <div className="absolute inset-0 flex flex-col">
              <Tasks />
            </div>
          </div>
          <StatsWidgets />
        </div>
      </div>
    </main>
  );
}
