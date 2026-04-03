export async function query(messages) {
    const data = {
        messages: messages,
        model: "Qwen/Qwen3.5-27B:novita",
    };

    const response = await fetch(import.meta.env.VITE_API_URL, {
        headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(data),
    });
    
    if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result;
}
