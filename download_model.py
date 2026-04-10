import os
from sentence_transformers import SentenceTransformer

model_name = "sentence-transformers/all-MiniLM-L6-v2"
output_path = "./models/all-MiniLM-L6-v2"

print(f"Downloading {model_name}...")
model = SentenceTransformer(model_name)
print(f"Successfully downloaded. Saving to {output_path}...")
model.save(output_path)
print("Done!")
