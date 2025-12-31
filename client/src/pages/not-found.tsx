import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4 rounded-2xl shadow-xl">
        <CardContent className="pt-6 pb-6 text-center">
          <div className="flex mb-4 justify-center gap-2">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>

          <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">404 Page Not Found</h1>
          <p className="text-gray-600 mb-8 mt-2 text-lg">
            This dinosaur seems to have wandered off the map.
          </p>

          <Link href="/">
            <Button className="w-full text-lg h-12">Return Home</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
