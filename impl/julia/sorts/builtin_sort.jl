# Julia's own sort!, as the baseline for the hand-written sorts.
function builtin_sort!(a::Vector{Int64})
    sort!(a)
    return a
end
