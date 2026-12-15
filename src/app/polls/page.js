//src/app/polls/page.js

import PollList from "@/pages/public/PollList";

export default function PollsPage() {
  return (
    <main>
      <PollList compact={false} />
    </main>
  );
}