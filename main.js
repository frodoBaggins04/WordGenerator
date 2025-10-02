//This is a random word generator app trial run with some basic HTML and CSS
//This simple app should generate a random word from selection of random words
//Essentially, when I give the program 5 letters it should generate all possible random word with those 5 letters.


document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('inputLetters');
    const button = document.getElementById('generateBtn');

    button.addEventListener('click', async () => {
        const letters = input.value;
        console.log('Input letters:', letters);
        const resultsDiv = document.getElementById('results') || createResultsDiv();
        const perms = getAllPermutations(letters).filter(word => word.length === 5);
        const validWords = await filterRealWords(perms);
        resultsDiv.innerHTML = validWords.length > 0
            ? validWords.join('<br>')
            : 'No valid words found.';
    });
});
 
// Helper to create results div if not present
function createResultsDiv() {
    const div = document.createElement('div');
    div.id = 'results';
    document.body.appendChild(div);
    return div;
}

// Generate all permutations of the given letters
function getAllPermutations(str) {
    if (str.length === 0) return [];
    const results = new Set();
    function permute(prefix, remaining) {
        if (prefix.length > 0) results.add(prefix);
        for (let i = 0; i < remaining.length; i++) {
            permute(prefix + remaining[i], remaining.slice(0, i) + remaining.slice(i + 1));
        }
    }
    permute('', str);
    return Array.from(results);
}

// Filter permutations to only real words using Datamuse API
async function filterRealWords(words) {
    const valid = [];
    for (const word of words) {
        try {
            const response = await fetch(`https://api.datamuse.com/words?sp=${word}`);
            if (response.ok) {
                const data = await response.json();
                if (data.some(entry => entry.word.toLowerCase() === word.toLowerCase())) {
                    valid.push(word);
                }
            }
        } catch (e) {
            // Ignore errors for individual requests
        }
    }
    return valid;
}



async function fetchData(letters){

    try {
        const response = await fetch(`https://api.datamuse.com/words?sp=${letters}`);
        if (!response.ok) {
            throw new Error("Could not fetch resource");
        }
        const data = await response.json();
        // Helper to check if a word is an exact anagram of the input letters
        function isExactAnagram(word, letters) {
            return word.length === letters.length &&
                [...word].sort().join('') === [...letters].sort().join('');
        }
        // Filter words to only exact anagrams
        const validWords = data
            .map(entry => entry.word)
            .filter(word => isExactAnagram(word, letters));
        return validWords;
    } catch (error) {
        console.error(error);
        return [];
    }

}