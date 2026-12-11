# Gnome sort: step forward while the pair is in order, otherwise swap and step back.
function gnome_sort!(a::Vector{Int64})
    n = length(a)
    i = 1
    while i <= n
        if i == 1 || a[i-1] <= a[i]
            i += 1
        else
            a[i-1], a[i] = a[i], a[i-1]
            i -= 1
        end
    end
    return a
end
