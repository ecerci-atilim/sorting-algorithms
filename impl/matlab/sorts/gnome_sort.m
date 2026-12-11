function a = gnome_sort(a)
%GNOME_SORT Step forward while the pair is in order, otherwise swap and step back.
n = numel(a);
i = 1;
while i <= n
    if i == 1 || a(i-1) <= a(i)
        i = i + 1;
    else
        t = a(i-1);
        a(i-1) = a(i);
        a(i) = t;
        i = i - 1;
    end
end
end
