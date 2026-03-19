import { useState, useEffect } from "react";
import { ref, onValue } from "firebase/database";
import { rtdb } from "../firebaseConfig";

export function useGetDB(dbName) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dbRef = ref(rtdb, dbName);

    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const val = snapshot.val();
          const values =
            val && typeof val === "object"
              ? Object.entries(val).map(([key, value]) => ({
                  id: key,
                  ...value,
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