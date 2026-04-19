import numpy as np

def get_explanation(vec, vectorizer):
    feature_names = vectorizer.get_feature_names_out()
    dense = vec.toarray()[0]

    top_indices = np.argsort(dense)[-5:]
    words = [feature_names[i] for i in top_indices if dense[i] > 0]

    return words