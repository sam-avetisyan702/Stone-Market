import { useState, useEffect } from "react";
import { ref, onValue, DataSnapshot } from "firebase/database";
import { rtdb } from "../firebaseConfig";

export function useGetDB<T>(dbName: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const dbRef = ref(rtdb, dbName);

    const unsubscribe = onValue(
      dbRef,
      (snapshot: DataSnapshot) => {
        if (snapshot.exists()) {
          const val = snapshot.val();
          const values =
            val && typeof val === "object"
              ? Object.entries(val).map(([key, value]) => ({
                  id: key,
                  ...(value as any),
                }))
              : [val];
          setData(values);
        } else {
          setData([]);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [dbName]);

  return { data, loading, error };
}